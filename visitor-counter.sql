-- Run once in Supabase SQL Editor. Safe to run again without resetting totals.
begin;
create schema if not exists tsm_private;
revoke all on schema tsm_private from public,anon,authenticated;
create table if not exists tsm_private.visit_days(
  day_ist date primary key, visits bigint not null default 0
);
create table if not exists tsm_private.visit_keys(
  day_ist date not null, browser_key uuid not null, primary key(day_ist,browser_key)
);
revoke all on tsm_private.visit_days,tsm_private.visit_keys from public,anon,authenticated;
create or replace function public.tsm_visit(visit_key uuid default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 d date := (now() at time zone 'Asia/Kolkata')::date;
begin
 if visit_key is not null then
  insert into tsm_private.visit_keys values(d,visit_key) on conflict do nothing;
  if found then
   insert into tsm_private.visit_days as v values(d,1)
   on conflict(day_ist) do update set visits=v.visits+1;
   delete from tsm_private.visit_keys where day_ist<d;
  end if;
 end if;
 return (select jsonb_build_object('today',coalesce(sum(visits) filter(where day_ist=d),0),
 'total',coalesce(sum(visits),0)) from tsm_private.visit_days);
end;
$$;
revoke all on function public.tsm_visit(uuid) from public;
grant execute on function public.tsm_visit(uuid) to anon,authenticated;
commit;
