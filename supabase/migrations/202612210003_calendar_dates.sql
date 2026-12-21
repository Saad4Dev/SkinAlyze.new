begin;
-- A local calendar day may be one day ahead of UTC (time zones up to UTC+14).
-- The browser limits entry to its own current day; the database bounds direct clients too.
alter table public.daily_logs drop constraint daily_logs_date_check;
alter table public.daily_logs add constraint daily_logs_date_check check(date <= current_date + 1);
alter table public.routine_completions drop constraint routine_completions_date_check;
alter table public.routine_completions add constraint routine_completions_date_check check(date <= current_date + 1);
commit;
