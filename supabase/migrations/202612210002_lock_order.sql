begin;
create or replace function public.guard_write() returns trigger language plpgsql security definer set search_path='' as $$
declare owner_id uuid; total integer; maximum integer;
begin
 owner_id := new.user_id;
 -- Use one lock order across profile and child-table writes, including concurrent devices.
 perform 1 from public.profiles where user_id=owner_id for update;
 if auth.uid() is not null then
  if owner_id<>auth.uid() then raise exception 'Forbidden'; end if;
  perform public.consume_request('mutation');
 end if;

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
commit;
