-- Run once in a NEW Supabase project. Do not add passwords here.
begin;
create table public.tsm_admins(user_id uuid primary key references auth.users(id) on delete cascade);
create table public.tsm_posts(
 id text primary key check (id ~ '^[0-9]{13}-[a-f0-9-]{36}$'),
 title text not null check(length(trim(title)) between 1 and 160),
 body text not null check(length(trim(body)) between 1 and 6000),
 photos jsonb not null default '[]' check(jsonb_typeof(photos)='array' and jsonb_array_length(photos)<=6 and length(photos::text)<8000000)
);
alter table public.tsm_admins enable row level security;
alter table public.tsm_posts enable row level security;
revoke all on public.tsm_admins,public.tsm_posts from public,anon,authenticated;
grant select on public.tsm_admins to authenticated;
grant select on public.tsm_posts to anon,authenticated;
grant insert, update, delete on public.tsm_posts to authenticated;
create policy own_status on public.tsm_admins for select to authenticated using(user_id=(select auth.uid()));
create policy read_posts on public.tsm_posts for select to anon,authenticated using(true);
create policy manage_posts on public.tsm_posts for all to authenticated
 using(exists(select 1 from public.tsm_admins where user_id=(select auth.uid())))
 with check(exists(select 1 from public.tsm_admins where user_id=(select auth.uid())));
commit;
