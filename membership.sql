-- Run after admin-setup.sql. No passwords, keys or personal data in this script.
begin;
create schema if not exists tsm_private;
revoke all on schema tsm_private from public,anon,authenticated;
create table if not exists tsm_private.staff(uid uuid primary key references auth.users(id) on delete cascade,level text check(level in ('super','district')),area text not null default '');
create table if not exists tsm_private.people(
 uid uuid primary key references auth.users(id) on delete cascade, ticket uuid unique default gen_random_uuid(), num bigint generated always as identity unique,
 person text not null,phone text not null unique,area text not null,photo text not null,position text default 'Volunteer',
 status text default 'Pending',issued date,expires date,renew boolean default false,correction text default '',created timestamptz default now());
create table if not exists tsm_private.cases(
 id uuid primary key default gen_random_uuid(),uid uuid references auth.users(id) on delete cascade,kind text,area text,body text,photo text,status text default 'Pending',created timestamptz default now());
create table if not exists tsm_private.docs(id uuid primary key default gen_random_uuid(),uid uuid references tsm_private.people(uid) on delete cascade,kind text,body text,issued date default current_date,valid boolean default true);
create table if not exists tsm_private.logs(id bigint generated always as identity primary key,actor uuid, action text,record text,created timestamptz default now());
create table if not exists tsm_private.office(id uuid primary key default gen_random_uuid(),kind text,body text,created date default current_date);
create table if not exists tsm_private.push(uid uuid primary key references auth.users(id) on delete cascade,subscription jsonb);
create table if not exists tsm_private.scores(uid uuid references auth.users(id) on delete cascade,played date default current_date,nick text,score int check(score between 0 and 3),primary key(uid,played));
revoke all on all tables in schema tsm_private from public,anon,authenticated;
create or replace function public.tsm_service(op text,p jsonb default '{}'::jsonb) returns jsonb language plpgsql security definer set search_path='' set timezone='Asia/Kolkata' as $$
#variable_conflict use_variable
declare
 me uuid:=auth.uid(); lvl text; region text; target uuid; obj uuid; m tsm_private.people%rowtype; item tsm_private.cases%rowtype;
 area text:=trim(coalesce(p->>'area','')); person text:=trim(coalesce(p->>'person','')); phone text:=coalesce(p->>'phone',''); photo text:=coalesce(p->>'photo',''); body text:=trim(coalesce(p->>'body','')); kind text:=coalesce(p->>'kind',''); result jsonb; office boolean; isboss boolean;
begin
 if op='verify' then
 select jsonb_build_object('type','Membership','number','TSMF-'||num,'name',left(tsm_private.people.person,1)||'…','position',position,'issued',issued,'expires',expires,'status',case when status='Active' and expires<current_date then 'Expired' else status end) into result from tsm_private.people where ticket=(p->>'id')::uuid and issued is not null;
 if result is null then
 select jsonb_build_object('type',d.kind,'number',left(d.id::text,8),'issued',d.issued,'status',case when d.valid then 'Issued' else 'Revoked' end,'name',left(a.person,1)||'…') into result from tsm_private.docs d join tsm_private.people a using(uid) where d.id=(p->>'id')::uuid;
 end if;return coalesce(result,'{}'); end if;
 if op='impact' then
 return jsonb_build_object('members',(select count(*) from tsm_private.people where status='Active' and expires>=current_date),'districts',(select count(distinct lower(tsm_private.people.area)) from tsm_private.people where status='Active' and expires>=current_date),'resolved',(select count(*) from tsm_private.cases where status='Resolved' and tsm_private.cases.kind='Rescue'),'certificates',(select count(*) from tsm_private.docs where valid),'events',(select count(*) from tsm_private.office where tsm_private.office.kind='Completed event'),'trees',(select count(*) from tsm_private.office where tsm_private.office.kind='Plantation drive'));end if;
 if op='subscribe-list' and auth.role()='service_role' then return (select jsonb_agg(subscription) from tsm_private.push);end if;
 if op='leaders' then return (select jsonb_agg(x) from (select nick,score from tsm_private.scores where played=(now() at time zone 'Asia/Kolkata')::date order by score desc,nick limit 10)x);end if;
 if me is null then raise exception 'Sign in required';end if;
 if exists(select 1 from auth.mfa_factors where user_id=me and status='verified') and coalesce(auth.jwt()->>'aal','')<>'aal2' then raise exception '2FA required';end if;
 if op='quiz' and length(body) between 2 and 24 then insert into tsm_private.scores as sc(uid,played,nick,score) values(me,(now() at time zone 'Asia/Kolkata')::date,body,(p->>'score')::int) on conflict(uid,played) do update set score=greatest(sc.score,excluded.score),nick=excluded.nick;return '{}';end if;
 select s.level,s.area into lvl,region from tsm_private.staff s where uid=me;
 if lvl is null and exists(select 1 from public.tsm_admins where user_id=me) then lvl:='admin';end if;
 lvl:=coalesce(lvl,'member');office:=lvl in ('super','admin');isboss:=lvl='super';
 if op='mine' then return jsonb_build_object('role',lvl,'area',region,'profile',(select to_jsonb(t) from tsm_private.people t where uid=me),'documents',(select jsonb_agg(t) from tsm_private.docs t where uid=me),'reports',(select jsonb_agg(to_jsonb(t)-'photo' order by created desc) from tsm_private.cases t where uid=me));end if;
 if op='push' then
 if p->'sub' is null then delete from tsm_private.push where uid=me;
 elsif length((p->'sub')::text)<4000 and (p->'sub'->>'endpoint') ~ '^https://(fcm[.]google[.]com|updates[.]push[.]services[.]mozilla[.]com|web[.]push[.]apple[.]com)/' then insert into tsm_private.push values(me,p->'sub') on conflict(uid) do update set subscription=excluded.subscription;
 else raise exception 'Unsupported push endpoint';end if;return '{}'; end if;
 if length(photo)>230000 or (photo<>'' and photo !~ '^data:image/jpeg;base64,[a-zA-Z0-9+/=]+$') or length(body)>2500 or length(area)>110 then raise exception 'Check size and format';end if;
 if op='apply' then
 if length(person) not between 2 and 90 or length(area)<4 or phone !~ '^[6-9][0-9]{9}$' or photo='' or p->>'adult' is distinct from 'yes' then raise exception 'Incomplete application';end if;
 insert into tsm_private.people(uid,person,phone,photo,area) values(me,person,phone,photo,area) on conflict(uid) do update set person=excluded.person, phone=excluded.phone,photo=excluded.photo,area=excluded.area,status='Pending',correction='' where tsm_private.people.status='Correction' and tsm_private.people.issued is null;
 if not found then raise exception 'Already registered';end if;
 elsif op='renew' then update tsm_private.people set renew=true where uid=me and status='Active';
 elsif op='report' then
 if kind not in ('Rescue','Feedback','Profile correction') or length(body)<4 or length(area)<4 or (select count(*) from tsm_private.cases where uid=me and created>now()-interval '24 hours')>=5 then raise exception 'Check fields or daily limit';end if;
 insert into tsm_private.cases(uid,kind,area,body,photo) values(me,kind,area,body,photo);
 elsif lvl='member' then raise exception 'Staff only';
 elsif op='desk' then
 return jsonb_build_object('people',(select jsonb_agg(to_jsonb(t)-'photo' order by created desc) from tsm_private.people t where office or lower(t.area)=lower(region)),'cases',(select jsonb_agg(to_jsonb(t)-'photo' order by created desc) from tsm_private.cases t where office or lower(t.area)=lower(region)),'office',(select jsonb_agg(t order by created desc) from tsm_private.office t where office),'logs',(select jsonb_agg(t order by created desc) from (select * from tsm_private.logs where isboss order by id desc limit 200)t),'staff',(select jsonb_agg(t) from tsm_private.staff t where isboss),'admins',(select jsonb_agg(user_id) from public.tsm_admins where isboss),'docs',(select jsonb_agg(t) from tsm_private.docs t where office));
 elsif op in ('case','casephoto') then
 obj:=(p->>'id')::uuid;select * into item from tsm_private.cases where id=obj and (office or lower(tsm_private.cases.area)=lower(region)) for update;
 if not found then raise exception 'Not assigned';end if;
 if op='casephoto' then return jsonb_build_object('photo',item.photo);end if;
 if kind not in ('Pending','In progress','Resolved','Closed') then raise exception 'Bad status';end if;
 update tsm_private.cases set status=kind where id=obj;
 elsif op='office' and office then
 if body='' or kind not in ('Meeting','Attendance','Letter','Notice','Plantation drive','Completed event') then raise exception 'Check fields';end if;
 insert into tsm_private.office(kind,body) values(kind,body);
 elsif op='staff' and isboss then
 target:=(p->>'uid')::uuid;
 if target=me or exists(select 1 from tsm_private.staff where uid=target and level='super') or kind not in ('admin','district','remove') then raise exception 'Protected role';end if;
 delete from public.tsm_admins where user_id=target;delete from tsm_private.staff where uid=target;
 if kind='admin' then insert into public.tsm_admins values(target);
 elsif kind='district' and length(area)>=4 then insert into tsm_private.staff values(target,'district',area);
 elsif kind='district' then raise exception 'Area required';end if;
 elsif op='revoke' and office then obj:=(p->>'id')::uuid;update tsm_private.docs set valid=false where id=obj;
 else
 target:=(p->>'uid')::uuid;
 select * into m from tsm_private.people a where a.uid=target and (office or lower(a.area)=lower(region)) for update;
 if not found then raise exception 'Not assigned';end if;
 if op='profile' then return to_jsonb(m);end if;
 if not office or target=me then raise exception 'Independent administrator required';end if;
 if op='decision' and kind in ('Rejected','Correction') and m.status='Pending' then update tsm_private.people set status=kind,correction=body where uid=target;
 elsif op='decision' and kind='Approve' and m.status='Pending' then update tsm_private.people set status='Active',issued=current_date,expires=(current_date+interval '1 year')::date,position=left(coalesce(nullif(body,''),'Volunteer'),65),correction='' where uid=target;
 elsif op='decision' and kind='Renew' and m.status='Active' and m.renew then update tsm_private.people set renew=false,expires=(greatest(current_date,expires)+interval '1 year')::date where uid=target;
 elsif op='decision' and kind='Suspend' and m.status='Active' then update tsm_private.people set status='Suspended' where uid=target;
 elsif op='decision' and kind='Restore' and m.status='Suspended' then update tsm_private.people set status='Active' where uid=target;
 elsif op='decision' and kind='Cancel' and m.issued is not null then update tsm_private.people set status='Cancelled',renew=false where uid=target;
 elsif op='correct' and length(person) between 2 and 90 and length(area)>3 and phone ~ '^[6-9][0-9]{9}$' then update tsm_private.people set person=trim(p->>'person'),area=trim(p->>'area'),phone=p->>'phone' where uid=target;
 elsif op='issue' and m.status='Active' and m.expires>=current_date and length(body)>2 and kind in ('Appointment','Volunteer','Appreciation','Gau Seva','Social Service','Training','Experience') then insert into tsm_private.docs(uid,kind,body) values(target,kind,body);
 else raise exception 'Invalid operation';end if;
 end if;
 insert into tsm_private.logs(actor,action,record) values(me,op||' '||left(kind,60),coalesce(target,obj,me)::text);return '{"ok":true}';
exception when unique_violation then raise exception 'This application or phone is already in use';
end;$$;
revoke all on function public.tsm_service(text,jsonb) from public;
grant execute on function public.tsm_service(text,jsonb) to authenticated,anon,service_role;
create or replace function tsm_private.post_log() returns trigger language plpgsql security definer set search_path='' set timezone='Asia/Kolkata' as $$
begin
 insert into tsm_private.logs(actor,action,record) values(auth.uid(),'Post '||tg_op,case when tg_op='DELETE' then old.id else new.id end);return null;
end;$$;
drop trigger if exists post_log on public.tsm_posts;
create trigger post_log after insert or update or delete on public.tsm_posts for each row execute function tsm_private.post_log();
create or replace function public.tsm_auth_ok() returns boolean language sql stable security definer set search_path='' set timezone='Asia/Kolkata' as $$
select auth.jwt()->>'aal'='aal2' or not exists(select 1 from auth.mfa_factors where user_id=auth.uid() and status='verified')
$$;
drop policy if exists staff_factor on public.tsm_admins;
create policy staff_factor on public.tsm_admins as restrictive for select to authenticated using(public.tsm_auth_ok());
commit;
