create or replace function public.prevent_locked_prediction()
returns trigger
language plpgsql
as $$
declare
  lock_time timestamptz;
begin
  select locked_at into lock_time from public.matches where id = new.match_id;
  if lock_time - interval '3 minutes' <= now() then
    raise exception 'Predictions are locked 3 minutes before kickoff';
  end if;
  return new;
end;
$$;
