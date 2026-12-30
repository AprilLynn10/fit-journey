-- Additive only: no changes to existing meal or fitness records.
begin;
create table public.nutrition_ai_access (
 user_id uuid primary key references auth.users(id) on delete cascade
);
alter table public.nutrition_ai_access enable row level security;
revoke all on public.nutrition_ai_access from public,anon,authenticated;
grant select on public.nutrition_ai_access to service_role;
-- Fit Journey is a single-account private dashboard. Fail closed otherwise.
do $$ begin
 if (select count(*) from auth.users) <> 1 then raise exception 'Expected exactly one existing account'; end if;
 insert into public.nutrition_ai_access(user_id) select id from auth.users;
end $$;
create table public.nutrition_ai_usage (
 usage_date date primary key,
 attempts integer not null check(attempts between 0 and 8)
);
alter table public.nutrition_ai_usage enable row level security;
revoke all on public.nutrition_ai_usage from public,anon,authenticated;
grant select,insert,update on public.nutrition_ai_usage to service_role;
create function public.reserve_nutrition_ai(p_user_id uuid) returns text
language plpgsql security invoker set search_path = '' as $$
declare d date := (now() at time zone 'America/Chicago')::date;
begin
 if not exists(select 1 from public.nutrition_ai_access where user_id=p_user_id) then return 'forbidden'; end if;
 perform pg_advisory_xact_lock(92827131);
 if coalesce((select sum(attempts) from public.nutrition_ai_usage where usage_date >= date_trunc('month',d)::date and usage_date <= d),0)>=150 then return 'monthly'; end if;
 if coalesce((select attempts from public.nutrition_ai_usage where usage_date=d),0)>=8 then return 'daily'; end if;
 insert into public.nutrition_ai_usage(usage_date,attempts) values(d,1)
 on conflict(usage_date) do update set attempts=public.nutrition_ai_usage.attempts+1;
 return 'ok';
end $$;
revoke all on function public.reserve_nutrition_ai(uuid) from public,anon,authenticated;
grant execute on function public.reserve_nutrition_ai(uuid) to service_role;
commit;
