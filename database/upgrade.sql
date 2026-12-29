-- Run once in the SQL Editor of your EXISTING project
alter table profiles add column if not exists email text;
create or replace function handle_new_user() returns trigger language plpgsql security definer set search_path=public as
$$ begin insert into profiles(user_id,name,email,phone) values(new.id,new.raw_user_meta_data->>'name',new.email,new.phone); return new; end $$;
insert into profiles(user_id,name,email,phone)
  select id, raw_user_meta_data->>'name', email, phone from auth.users on conflict (user_id) do nothing;
update profiles p set email=u.email from auth.users u where u.id=p.user_id;

grant usage on schema public to authenticated;
grant select on districts, categories, profiles to authenticated;
grant select, insert, update, delete on suggestions, admin_responses to authenticated;
grant usage on all sequences in schema public to authenticated;

drop policy if exists del_s on suggestions;
create policy del_s on suggestions for delete using(user_id=auth.uid() or is_admin());
drop policy if exists del_r on admin_responses;
create policy del_r on admin_responses for delete using(is_admin());

alter publication supabase_realtime add table suggestions, admin_responses;
