create extension if not exists "pgcrypto";

create type public.user_role as enum ('user', 'admin');
create type public.match_status as enum ('scheduled', 'live', 'finished', 'postponed');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null unique check (char_length(username) between 3 and 32),
  display_name text,
  avatar_url text,
  favorite_team text,
  role public.user_role not null default 'user',
  total_points integer not null default 0,
  rank integer,
  created_at timestamptz not null default now()
);

create table public.teams (
  id uuid primary key default gen_random_uuid(),
  fifa_code text not null unique,
  name text not null,
  flag_url text,
  group_name text,
  created_at timestamptz not null default now()
);

create table public.matches (
  id uuid primary key default gen_random_uuid(),
  external_id text unique,
  home_team_id uuid not null references public.teams(id),
  away_team_id uuid not null references public.teams(id),
  kickoff_at timestamptz not null,
  locked_at timestamptz not null,
  stage text not null,
  venue text,
  status public.match_status not null default 'scheduled',
  home_score integer,
  away_score integer,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (home_team_id <> away_team_id),
  check (home_score is null or home_score >= 0),
  check (away_score is null or away_score >= 0)
);

create table public.predictions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  match_id uuid not null references public.matches(id) on delete cascade,
  home_score integer not null check (home_score between 0 and 20),
  away_score integer not null check (away_score between 0 and 20),
  points_awarded integer not null default 0,
  exact_score boolean not null default false,
  correct_outcome boolean not null default false,
  scored_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, match_id)
);

create table public.badges (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  description text not null,
  icon text not null
);

create table public.user_badges (
  user_id uuid not null references public.profiles(id) on delete cascade,
  badge_id uuid not null references public.badges(id) on delete cascade,
  earned_at timestamptz not null default now(),
  primary key (user_id, badge_id)
);

create index matches_kickoff_at_idx on public.matches(kickoff_at);
create index predictions_user_id_idx on public.predictions(user_id);
create index predictions_match_id_idx on public.predictions(match_id);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, username, display_name)
  values (
    new.id,
    'fan_' || substr(replace(new.id::text, '-', ''), 1, 10),
    coalesce(new.raw_user_meta_data->>'display_name', split_part(new.email, '@', 1))
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

create or replace function public.is_admin()
returns boolean
language sql
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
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

create trigger predictions_lock_guard
before insert or update on public.predictions
for each row execute function public.prevent_locked_prediction();

create or replace function public.score_finished_match(target_match_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  final_home integer;
  final_away integer;
begin
  select home_score, away_score
  into final_home, final_away
  from public.matches
  where id = target_match_id and status = 'finished';

  if final_home is null or final_away is null then
    raise exception 'Match is not finalized';
  end if;

  update public.predictions
  set
    exact_score = home_score = final_home and away_score = final_away,
    correct_outcome =
      sign(home_score - away_score) = sign(final_home - final_away),
    points_awarded =
      case
        when home_score = final_home and away_score = final_away then 5
        when sign(home_score - away_score) = sign(final_home - final_away)
          then 3 + case when (home_score - away_score) = (final_home - final_away) then 1 else 0 end
        else 0
      end,
    scored_at = now()
  where match_id = target_match_id;

  update public.profiles p
  set total_points = totals.points
  from (
    select user_id, coalesce(sum(points_awarded), 0)::integer as points
    from public.predictions
    group by user_id
  ) totals
  where p.id = totals.user_id;

  with ranked as (
    select id, dense_rank() over (order by total_points desc, created_at asc) as computed_rank
    from public.profiles
  )
  update public.profiles p
  set rank = ranked.computed_rank
  from ranked
  where p.id = ranked.id;
end;
$$;

create or replace view public.leaderboard_entries as
select
  p.id,
  p.username,
  p.display_name,
  p.avatar_url,
  p.favorite_team,
  p.total_points,
  p.rank,
  count(*) filter (where pr.exact_score) as exact_scores,
  count(*) filter (where pr.correct_outcome) as outcomes,
  coalesce(jsonb_agg(
    jsonb_build_object(
      'id', b.id,
      'code', b.code,
      'name', b.name,
      'description', b.description,
      'icon', b.icon,
      'earned_at', ub.earned_at
    )
  ) filter (where b.id is not null), '[]'::jsonb) as badges
from public.profiles p
left join public.predictions pr on pr.user_id = p.id
left join public.user_badges ub on ub.user_id = p.id
left join public.badges b on b.id = ub.badge_id
group by p.id;

alter table public.profiles enable row level security;
alter table public.teams enable row level security;
alter table public.matches enable row level security;
alter table public.predictions enable row level security;
alter table public.badges enable row level security;
alter table public.user_badges enable row level security;

create policy "profiles are publicly readable" on public.profiles for select using (true);
create policy "users insert own profile" on public.profiles for insert with check (auth.uid() = id);
create policy "users update own profile" on public.profiles for update using (auth.uid() = id);
create policy "admins manage profiles" on public.profiles for all using (public.is_admin());

create policy "teams are publicly readable" on public.teams for select using (true);
create policy "admins manage teams" on public.teams for all using (public.is_admin());

create policy "matches are publicly readable" on public.matches for select using (true);
create policy "admins manage matches" on public.matches for all using (public.is_admin());

create policy "users read own predictions" on public.predictions for select using (auth.uid() = user_id);
create policy "users insert own unlocked predictions" on public.predictions
  for insert with check (auth.uid() = user_id);
create policy "users update own unlocked predictions" on public.predictions
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "admins read predictions" on public.predictions for select using (public.is_admin());

create policy "badges are publicly readable" on public.badges for select using (true);
create policy "user badges are publicly readable" on public.user_badges for select using (true);
create policy "admins manage badges" on public.badges for all using (public.is_admin());
create policy "admins manage user badges" on public.user_badges for all using (public.is_admin());

insert into public.badges (code, name, description, icon) values
  ('exact_oracle', 'Exact Oracle', 'Hit five exact scores.', 'target'),
  ('hot_streak', 'Hot Streak', 'Score in four straight matches.', 'flame'),
  ('top_table', 'Top Table', 'Reach the weekly top ten.', 'trophy'),
  ('founding_fan', 'Founding Fan', 'Joined before kickoff.', 'award');
