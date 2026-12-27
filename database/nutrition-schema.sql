-- Add nutrition storage without changing existing fitness tables.
create table public.nutrition_meals (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
 meal_date date not null,
 meal_time time,
 meal_type text not null check(meal_type in ('Breakfast','Lunch','Dinner','Snack','Drink','Other')),
 meal_name text not null check(length(meal_name) between 1 and 160),
 energy_kcal numeric check(energy_kcal between 0 and 15000),
 low_kcal numeric check(low_kcal between 0 and 15000),
 high_kcal numeric check(high_kcal between 0 and 15000),
 protein_g numeric check(protein_g between 0 and 2000),
 carbs_g numeric check(carbs_g between 0 and 2000),
 fat_g numeric check(fat_g between 0 and 2000),
 fiber_g numeric check(fiber_g between 0 and 2000),
 estimate_source text not null default 'manual' check(estimate_source in ('manual','label','chatgpt')),
 notes text not null default '' check(length(notes)<=4000),
 photo_path text check(photo_path is null or photo_path = user_id::text || '/' || id::text || '.jpg'),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 check(low_kcal is null or (energy_kcal is not null and low_kcal<=energy_kcal)),
 check(high_kcal is null or (energy_kcal is not null and high_kcal>=energy_kcal))
);
create index nutrition_meals_owner_date on public.nutrition_meals(user_id,meal_date);
create table public.nutrition_days (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
 nutrition_date date not null,
 log_complete boolean not null default false,
 manual_total_kcal numeric check(manual_total_kcal between 0 and 20000),
 updated_at timestamptz not null default now(),
 unique(user_id,nutrition_date)
);
create table public.daily_energy (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
 activity_date date not null,
 source text not null check(source='samsung_health'),
 total_kcal numeric not null check(total_kcal between 0 and 20000),
 full_day boolean not null default false,
 updated_at timestamptz not null default now(),
 unique(user_id,activity_date,source)
);
alter table public.nutrition_meals enable row level security;
alter table public.nutrition_days enable row level security;
alter table public.daily_energy enable row level security;
create policy nutrition_meals_owner on public.nutrition_meals for all to authenticated using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id);
create policy nutrition_days_owner on public.nutrition_days for all to authenticated using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id);
create policy daily_energy_owner on public.daily_energy for all to authenticated using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id);
revoke all on public.nutrition_meals,public.nutrition_days,public.daily_energy from anon;
grant select,insert,update,delete on public.nutrition_meals,public.nutrition_days,public.daily_energy to authenticated;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values ('nutrition-photos','nutrition-photos',false,5000000,array['image/jpeg']);
create policy nutrition_photos_read on storage.objects for select to authenticated using(bucket_id='nutrition-photos' and (storage.foldername(name))[1]=(select auth.uid())::text);
create policy nutrition_photos_insert on storage.objects for insert to authenticated with check(bucket_id='nutrition-photos' and (storage.foldername(name))[1]=(select auth.uid())::text);
create policy nutrition_photos_update on storage.objects for update to authenticated using(bucket_id='nutrition-photos' and (storage.foldername(name))[1]=(select auth.uid())::text) with check(bucket_id='nutrition-photos' and (storage.foldername(name))[1]=(select auth.uid())::text);
create policy nutrition_photos_delete on storage.objects for delete to authenticated using(bucket_id='nutrition-photos' and (storage.foldername(name))[1]=(select auth.uid())::text);
