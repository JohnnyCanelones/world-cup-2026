import type { Prediction, ResultOutcome } from "@/lib/types";

export type FinalScore = {
  home_score: number;
  away_score: number;
};

export type ScoreBreakdown = {
  points: number;
  exactScore: boolean;
  correctOutcome: boolean;
  correctGoalDifference: boolean;
};

export const SCORING_RULES = {
  exactScore: 5,
  correctOutcome: 3,
  correctGoalDifferenceBonus: 1
} as const;

export function outcome(home: number, away: number): ResultOutcome {
  if (home > away) return "home";
  if (home < away) return "away";
  return "draw";
}

export function scorePrediction(
  prediction: Pick<Prediction, "home_score" | "away_score">,
  finalScore: FinalScore
): ScoreBreakdown {
  const exactScore =
    prediction.home_score === finalScore.home_score && prediction.away_score === finalScore.away_score;
  const correctOutcome =
    outcome(prediction.home_score, prediction.away_score) ===
    outcome(finalScore.home_score, finalScore.away_score);
  const correctGoalDifference =
    prediction.home_score - prediction.away_score === finalScore.home_score - finalScore.away_score;

  if (exactScore) {
    return {
      points: SCORING_RULES.exactScore,
      exactScore,
      correctOutcome,
      correctGoalDifference
    };
  }

  return {
    points:
      (correctOutcome ? SCORING_RULES.correctOutcome : 0) +
      (correctOutcome && correctGoalDifference ? SCORING_RULES.correctGoalDifferenceBonus : 0),
    exactScore,
    correctOutcome,
    correctGoalDifference
  };
}
