create or replace function public.enable_scoring_job_mode()
returns void
language sql
security definer
set search_path = public
as $$
  select set_config('app.scoring_job', 'true', false);
$$;

create or replace function public.prevent_locked_prediction()
returns trigger
language plpgsql
as $$
declare
  lock_time timestamptz;
begin
  if tg_op = 'UPDATE'
    and old.user_id = new.user_id
    and old.match_id = new.match_id
    and old.home_score = new.home_score
    and old.away_score = new.away_score
  then
    return new;
  end if;

  select locked_at into lock_time from public.matches where id = new.match_id;
  if lock_time - interval '3 minutes' <= now() then
    raise exception 'Predictions are locked 3 minutes before kickoff';
  end if;
  return new;
end;
$$;
