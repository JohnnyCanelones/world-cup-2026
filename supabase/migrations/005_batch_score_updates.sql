create or replace function public.batch_update_prediction_scores(updates jsonb)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  updated_count integer;
begin
  with payload as (
    select *
    from jsonb_to_recordset(updates) as item(
      id uuid,
      points_awarded integer,
      exact_score boolean,
      correct_outcome boolean,
      scored_at timestamptz
    )
  )
  update public.predictions p
  set
    points_awarded = payload.points_awarded,
    exact_score = payload.exact_score,
    correct_outcome = payload.correct_outcome,
    scored_at = payload.scored_at
  from payload
  where p.id = payload.id
    and (
      p.points_awarded is distinct from payload.points_awarded
      or p.exact_score is distinct from payload.exact_score
      or p.correct_outcome is distinct from payload.correct_outcome
      or p.scored_at is null
    );

  get diagnostics updated_count = row_count;
  return updated_count;
end;
$$;

create or replace function public.batch_update_profile_leaderboard(updates jsonb)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  updated_count integer;
begin
  with payload as (
    select *
    from jsonb_to_recordset(updates) as item(
      id uuid,
      total_points integer,
      rank integer
    )
  )
  update public.profiles p
  set
    total_points = payload.total_points,
    rank = payload.rank
  from payload
  where p.id = payload.id
    and (
      p.total_points is distinct from payload.total_points
      or p.rank is distinct from payload.rank
    );

  get diagnostics updated_count = row_count;
  return updated_count;
end;
$$;
