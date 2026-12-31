-- Run ONLY after real SMS works: unverified users then cannot submit
create or replace function is_verified() returns boolean language sql security definer set search_path=public as
$$ select exists(select 1 from auth.users where id=auth.uid() and email_confirmed_at is not null and phone_confirmed_at is not null) $$;
grant execute on function is_verified() to authenticated;
create policy verified_only on suggestions as restrictive for insert to authenticated with check(is_verified());
