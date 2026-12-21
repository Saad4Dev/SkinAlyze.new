begin;
create table public.profiles (
 user_id uuid primary key references auth.users(id) on delete cascade,
 name text not null default 'Your profile' check (length(name) between 1 and 60),
 skin_type text not null default '' check (skin_type in ('','Combination','Dry','Oily','Normal','Sensitive')),
 preferences jsonb not null default '{}' check (jsonb_typeof(preferences) = 'object' and octet_length(preferences::text) < 16000),
 assessment_draft jsonb,
 consent_version text not null default '2026-12-21',
 consent_at timestamptz not null default now(),
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.skin_concerns (
 user_id uuid not null references public.profiles(user_id) on delete cascade,
 concern text not null check (concern in ('Hydration','Uneven texture','Breakouts','Dullness','Sensitivity','Fine lines')),
 primary key(user_id,concern)
);
create table public.products (
 user_id uuid not null references public.profiles(user_id) on delete cascade,
 id text not null check (id ~ '^[a-zA-Z0-9_-]{1,100}$'), name text not null check(length(name) between 1 and 100),
 brand text not null default '' check(length(brand)<=80), category text not null check(category in ('Cleanser','Serum','Moisturizer','Sunscreen','Toner','Treatment','Other')),
 ingredients text not null default '' check(length(ingredients)<=200), frequency text check(length(frequency)<=80), notes text check(length(notes)<=1000),
 started_date date, active boolean not null default true,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now(), primary key(user_id,id)
);
create table public.daily_logs (
 user_id uuid not null references public.profiles(user_id) on delete cascade,
 date date not null check(date <= current_date), condition text not null check(condition in ('Clear','Balanced','Sensitive','Breakout')),
 water numeric not null check(water between 0 and 15), sleep numeric not null check(sleep between 0 and 24),
 stress text not null check(stress in ('Low','Moderate','High')), diet text not null check(diet in ('Balanced','Excellent','Okay','Needs attention')),
 notes text not null default '' check(length(notes)<=1500), created_at timestamptz not null default now(), updated_at timestamptz not null default now(), primary key(user_id,date)
);
create table public.goals (
 user_id uuid not null references public.profiles(user_id) on delete cascade,
 id text not null check(id ~ '^[a-zA-Z0-9_-]{1,100}$'), name text not null check(length(name) between 1 and 100),
 current integer not null default 0 check(current>=0), target integer not null check(target between 1 and 10000 and current<=target),
 created_at timestamptz not null default now(), updated_at timestamptz not null default now(), primary key(user_id,id)
);
create table public.goal_progress (
 id uuid primary key default gen_random_uuid(), user_id uuid not null, goal_id text not null,
 progress integer not null, recorded_at timestamptz not null default now(),
 foreign key(user_id, goal_id) references public.goals(user_id,id) on delete cascade
);
create index goal_progress_owner_date on public.goal_progress(user_id,recorded_at desc);
create table public.routine_completions (
 user_id uuid not null, product_id text not null, date date not null check(date<=current_date), period text not null check(period in ('Morning','Evening')),
 completed boolean not null, updated_at timestamptz not null default now(), primary key(user_id,date,period,product_id),
 foreign key(user_id,product_id) references public.products(user_id,id) on delete cascade
);
create table public.analyses (
 user_id uuid not null references public.profiles(user_id) on delete cascade, id uuid not null default gen_random_uuid(),
 notes text not null default '' check(length(notes)<=1500), image_path text,
 summary jsonb not null default '[]' check(jsonb_typeof(summary)='array' and octet_length(summary::text)<16000),
 provider text not null default 'rules-v1' check(provider='rules-v1'), consent_at timestamptz not null default now(),
 created_at timestamptz not null default now(), primary key(user_id,id),
 check(image_path is null or image_path = user_id::text || '/' || id::text || '.webp')
);
create index analyses_owner_date on public.analyses(user_id, created_at desc);
create table public.saved_recommendations (
 user_id uuid not null references public.profiles(user_id) on delete cascade, id text not null check(length(id)<=100), created_at timestamptz not null default now(), primary key(user_id,id)
);
create table public.recommendation_cache (
 user_id uuid primary key references public.profiles(user_id) on delete cascade,
 fingerprint text not null check(length(fingerprint)<=150000), result jsonb not null check(octet_length(result::text)<16000), expires_at timestamptz not null
);
create table public.notifications (
 user_id uuid not null references public.profiles(user_id) on delete cascade, id uuid not null default gen_random_uuid(),
 title text not null check(length(title)<=200), read boolean not null default false, created_at timestamptz not null default now(), primary key(user_id,id)
);
create table public.request_limits (
 user_id uuid not null references auth.users(id) on delete cascade, bucket text not null,
 window_start timestamptz not null, requests integer not null, primary key(user_id,bucket)
);
alter table public.request_limits enable row level security;
-- Authenticated clients can execute only a rate-limited, fixed-bucket function, not edit counters.
create function public.consume_request(request_bucket text) returns void language plpgsql security definer set search_path='' as $$
declare max_requests integer; period interval; n integer;
begin
 if auth.uid() is null then raise exception 'Unauthenticated'; end if;
 select case request_bucket when 'read' then 120 when 'write' then 60 when 'mutation' then 180 when 'analysis' then 10 else 0 end into max_requests;
 if max_requests=0 then raise exception 'Invalid bucket'; end if;
 period := case when request_bucket='analysis' then interval '1 day' else interval '1 minute' end;
 insert into public.request_limits(user_id,bucket,window_start,requests) values(auth.uid(),request_bucket,now(),1)
 on conflict(user_id,bucket) do update set
 requests=case when public.request_limits.window_start < now()-period then 1 else public.request_limits.requests+1 end,
 window_start=case when public.request_limits.window_start < now()-period then now() else public.request_limits.window_start end
 returning requests into n;
 if n>max_requests then raise exception 'rate limit exceeded'; end if;
end $$;
revoke all on function public.consume_request(text) from public, anon;
grant execute on function public.consume_request(text) to authenticated;

create function public.guard_write() returns trigger language plpgsql security definer set search_path='' as $$
declare owner_id uuid; total integer; maximum integer;
begin
 owner_id := new.user_id;
 if auth.uid() is not null then
  if owner_id<>auth.uid() then raise exception 'Forbidden'; end if;
  perform public.consume_request('mutation');
 end if;
 -- Serialize per-user writes to make quotas safe under concurrent requests.
 perform 1 from public.profiles where user_id=owner_id for update;
 if tg_op='INSERT' then
  maximum := case tg_table_name when 'products' then 100 when 'daily_logs' then 730 when 'goals' then 50 when 'goal_progress' then 5000 when 'routine_completions' then 5000 when 'analyses' then 100 when 'saved_recommendations' then 100 when 'notifications' then 100 else 0 end;
  if maximum>0 then
   execute format('select count(*) from public.%I where user_id=$1',tg_table_name) into total using owner_id;
   if total>=maximum then raise exception 'record quota exceeded'; end if;
  end if;
  if tg_table_name='analyses' then
  if new.image_path is not null then
   select count(*) into total from public.analyses where user_id=owner_id and image_path is not null;
   if total>=20 then raise exception 'image quota exceeded'; end if;
  end if;
  end if;
 end if;
 if tg_table_name in ('profiles','products','daily_logs','goals','routine_completions') then new.updated_at=now(); end if;
 return new;
end $$;
revoke all on function public.guard_write() from public, anon, authenticated;

do $$ declare t text; begin
 foreach t in array array['profiles','skin_concerns','products','daily_logs','goals','goal_progress','routine_completions','analyses','saved_recommendations','recommendation_cache','notifications'] loop
  execute format('alter table public.%I enable row level security',t);
  execute format('create policy own_select on public.%I for select to authenticated using ((select auth.uid())=user_id)',t);
  execute format('create policy own_insert on public.%I for insert to authenticated with check ((select auth.uid())=user_id)',t);
  execute format('create policy own_update on public.%I for update to authenticated using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id)',t);
  execute format('create policy own_delete on public.%I for delete to authenticated using ((select auth.uid())=user_id)',t);
  execute format('create trigger quota_and_timestamp before insert or update on public.%I for each row execute function public.guard_write()',t);
 end loop;
end $$;
-- Profile lifecycle and image records are managed only through verified server flows.
drop policy own_insert on public.profiles;
drop policy own_delete on public.profiles;
drop policy own_insert on public.analyses;
drop policy own_update on public.analyses;
drop policy own_delete on public.analyses;
-- Audit history cannot be forged by client inserts. Trigger records actual goal changes.
drop policy own_insert on public.goal_progress;
drop policy own_update on public.goal_progress;
create function public.record_goal_progress() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if tg_op='INSERT' or old.current is distinct from new.current then
  insert into public.goal_progress(user_id,goal_id,progress) values(new.user_id,new.id,new.current);
 end if;
 return new;
end $$;
revoke all on function public.record_goal_progress() from public, anon, authenticated;
create trigger record_goal after insert or update on public.goals for each row execute function public.record_goal_progress();

create function public.update_profile(profile_name text, profile_skin_type text, profile_concerns text[]) returns void language plpgsql security invoker set search_path='' as $$
begin
 update public.profiles set name=profile_name, skin_type=profile_skin_type where user_id=auth.uid();
 delete from public.skin_concerns where user_id=auth.uid();
 insert into public.skin_concerns(user_id,concern) select auth.uid(),c from unnest(profile_concerns) c;
end $$;
create function public.set_preference(preference_key text, preference_value jsonb) returns void language plpgsql security invoker set search_path='' as $$
begin
 if length(preference_key)>80 or length(preference_key)=0 or jsonb_typeof(preference_value) not in ('string','number') or octet_length(preference_value::text)>1200 then raise exception 'Invalid preference'; end if;
 update public.profiles set preferences=jsonb_set(preferences,array[preference_key],preference_value) where user_id=auth.uid();
end $$;
revoke all on function public.update_profile(text,text,text[]) from public, anon;
revoke all on function public.set_preference(text,jsonb) from public, anon;
grant execute on function public.update_profile(text,text,text[]) to authenticated;
grant execute on function public.set_preference(text,jsonb) to authenticated;

create function public.create_user_profile() returns trigger language plpgsql security definer set search_path='' as $$
begin
 insert into public.profiles(user_id,name) values(new.id,left(coalesce(nullif(trim(new.raw_user_meta_data->>'name'),''),'Your profile'),60));
 insert into public.notifications(user_id,title) values(new.id,'Welcome. Complete your skin profile, add your own products and record your first check-in.');
 return new;
end $$;
revoke all on function public.create_user_profile() from public, anon, authenticated;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.create_user_profile();

-- No object policies grant direct uploads or public reads. Server validates/re-encodes bytes.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values('skin-images','skin-images',false,1048576,array['image/webp']);
commit;
