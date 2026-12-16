-- Run this once in Supabase: SQL Editor > New query > paste > Run
create table profiles(user_id uuid primary key references auth.users on delete cascade, name text, email text, role text not null default 'citizen' check(role in('citizen','admin')));
create table categories(category_id serial primary key, category_name text unique not null);
insert into categories(category_name) values('Roads'),('Water'),('Garbage'),('Streetlights'),('Parks'),('Safety'),('Other');
create table suggestions(suggestion_id uuid primary key default gen_random_uuid(), user_id uuid not null references profiles(user_id) on delete cascade, category_id int references categories, title text not null, description text not null, status text not null default 'Received' check(status in('Received','Under review','In progress','Done')), created_at timestamptz default now());
create table admin_responses(response_id serial primary key, suggestion_id uuid not null references suggestions on delete cascade, response text not null, created_at timestamptz default now());

create function is_admin() returns boolean language sql security definer set search_path=public as $$ select exists(select 1 from profiles where user_id=auth.uid() and role='admin') $$;
create function handle_new_user() returns trigger language plpgsql security definer set search_path=public as $$ begin insert into profiles(user_id,name,email) values(new.id,new.raw_user_meta_data->>'name',new.email); return new; end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function handle_new_user();

alter table profiles enable row level security; alter table categories enable row level security; alter table suggestions enable row level security; alter table admin_responses enable row level security;
create policy "own or admin profile" on profiles for select using(user_id=auth.uid() or is_admin());
create policy "read categories" on categories for select using(true);
create policy "read suggestions" on suggestions for select using(user_id=auth.uid() or is_admin());
create policy "citizen inserts own" on suggestions for insert with check(user_id=auth.uid());
create policy "admin updates" on suggestions for update using(is_admin());
create policy "read responses" on admin_responses for select using(is_admin() or exists(select 1 from suggestions s where s.suggestion_id=admin_responses.suggestion_id and s.user_id=auth.uid()));
create policy "admin responds" on admin_responses for insert with check(is_admin());

-- After you register your own account, make it an admin:
-- update profiles set role='admin' where email='YOUR-EMAIL';
