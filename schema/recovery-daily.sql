create table public.recovery_daily (
 user_id uuid not null references auth.users(id) on delete cascade,
 recovery_date date not null,
 source text not null check (source in ('oura','samsung','manual')),
 sleep_minutes numeric check (sleep_minutes between 0 and 1440),
 sleep_window_minutes numeric check (sleep_window_minutes between 0 and 1440),
 deep_minutes numeric check (deep_minutes between 0 and 1440),
 rem_minutes numeric check (rem_minutes between 0 and 1440),
 light_minutes numeric check (light_minutes between 0 and 1440),
 overnight_hr_bpm numeric check (overnight_hr_bpm > 0),
 hrv_ms numeric check (hrv_ms >= 0),
 readiness_score integer check (readiness_score between 0 and 100),
 sleep_score integer check (sleep_score between 0 and 100),
 updated_at timestamptz not null default now(),
 primary key(user_id,recovery_date,source)
);
alter table public.recovery_daily enable row level security;
revoke all on public.recovery_daily from public, anon;
grant select,insert,update,delete on public.recovery_daily to authenticated;
create policy recovery_owner on public.recovery_daily for all to authenticated using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id);
