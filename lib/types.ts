export type MatchStatus = "scheduled" | "live" | "finished" | "postponed";

export type Profile = {
  id: string;
  username: string;
  display_name: string | null;
  avatar_url: string | null;
  favorite_team: string | null;
  role: "user" | "admin";
  total_points: number;
  rank: number | null;
  created_at: string;
};

export type Team = {
  id: string;
  fifa_code: string;
  name: string;
  flag_url: string | null;
  group_name: string | null;
};

export type Match = {
  id: string;
  external_id: string | null;
  home_team_id: string;
  away_team_id: string;
  kickoff_at: string;
  stage: string;
  venue: string | null;
  status: MatchStatus;
  home_score: number | null;
  away_score: number | null;
  locked_at: string;
  home_team: Team;
  away_team: Team;
};

export type Prediction = {
  id: string;
  user_id: string;
  match_id: string;
  home_score: number;
  away_score: number;
  points_awarded: number;
  created_at: string;
  updated_at: string;
};

export type PredictionWithMatch = Prediction & {
  match: Match;
};

export type LeaderboardEntry = Pick<
  Profile,
  "id" | "username" | "display_name" | "avatar_url" | "favorite_team" | "total_points" | "rank"
> & {
  exact_scores: number;
  outcomes: number;
  badges: Badge[];
};

export type Badge = {
  id: string;
  code: string;
  name: string;
  description: string;
  icon: string;
  earned_at?: string;
};

export type ResultOutcome = "home" | "draw" | "away";
