-- Run once in a NEW Supabase project (SQL Editor)
create table districts(name text primary key, name_kn text not null);
insert into districts values ('Bagalkot','ಬಾಗಲಕೋಟೆ'),('Ballari','ಬಳ್ಳಾರಿ'),('Belagavi','ಬೆಳಗಾವಿ'),('Bengaluru North','ಬೆಂಗಳೂರು ಉತ್ತರ'),('Bengaluru South','ಬೆಂಗಳೂರು ದಕ್ಷಿಣ'),('Bengaluru Urban','ಬೆಂಗಳೂರು ನಗರ'),('Bidar','ಬೀದರ್'),('Chamarajanagar','ಚಾಮರಾಜನಗರ'),('Chikkaballapura','ಚಿಕ್ಕಬಳ್ಳಾಪುರ'),('Chikkamagaluru','ಚಿಕ್ಕಮಗಳೂರು'),('Chitradurga','ಚಿತ್ರದುರ್ಗ'),('Dakshina Kannada','ದಕ್ಷಿಣ ಕನ್ನಡ'),('Davanagere','ದಾವಣಗೆರೆ'),('Dharwad','ಧಾರವಾಡ'),('Gadag','ಗದಗ'),('Hassan','ಹಾಸನ'),('Haveri','ಹಾವೇರಿ'),('Kalaburagi','ಕಲಬುರಗಿ'),('Kodagu','ಕೊಡಗು'),('Kolar','ಕೋಲಾರ'),('Koppal','ಕೊಪ್ಪಳ'),('Mandya','ಮಂಡ್ಯ'),('Mysuru','ಮೈಸೂರು'),('Raichur','ರಾಯಚೂರು'),('Shivamogga','ಶಿವಮೊಗ್ಗ'),('Tumakuru','ತುಮಕೂರು'),('Udupi','ಉಡುಪಿ'),('Uttara Kannada','ಉತ್ತರ ಕನ್ನಡ'),('Vijayapura','ವಿಜಯಪುರ'),('Vijayanagara','ವಿಜಯನಗರ'),('Yadgir','ಯಾದಗಿರಿ');
create table categories(category_id serial primary key, category_name text unique not null);
insert into categories(category_name) values('Roads'),('Water'),('Garbage'),('Streetlights'),('Parks'),('Safety'),('Other');
create table profiles(user_id uuid primary key references auth.users on delete cascade, name text, phone text, role text not null default 'citizen' check(role in('citizen','admin')));
create table suggestions(
  suggestion_id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles on delete cascade,
  category_id int not null references categories,
  title text not null, description text not null,
  district text not null references districts,
  town text not null, ward int not null check(ward between 1 and 999),
  address text not null, pincode text not null check(pincode ~ '^5[6-9][0-9]{4}$'),
  latitude double precision, longitude double precision,
  status text not null default 'Received' check(status in('Received','Under review','In progress','Done')),
  created_at timestamptz default now());
create table admin_responses(response_id serial primary key, suggestion_id uuid not null references suggestions on delete cascade, response text not null, created_at timestamptz default now());

create function is_admin() returns boolean language sql security definer set search_path=public as
$$ select exists(select 1 from profiles where user_id=auth.uid() and role='admin') $$;
create function handle_new_user() returns trigger language plpgsql security definer set search_path=public as
$$ begin insert into profiles(user_id,name,phone) values(new.id,new.raw_user_meta_data->>'name',new.phone); return new; end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function handle_new_user();

alter table districts enable row level security;
alter table categories enable row level security;
alter table profiles enable row level security;
alter table suggestions enable row level security;
alter table admin_responses enable row level security;
create policy a on districts for select using(true);
create policy b on categories for select using(true);
create policy c on profiles for select using(user_id=auth.uid() or is_admin());
create policy d on suggestions for select using(user_id=auth.uid() or is_admin());
create policy e on suggestions for insert with check(user_id=auth.uid() and status='Received');
create policy f on suggestions for update using(is_admin());
create policy g on admin_responses for select using(exists(select 1 from suggestions s where s.suggestion_id=admin_responses.suggestion_id));
create policy h on admin_responses for insert with check(is_admin());
