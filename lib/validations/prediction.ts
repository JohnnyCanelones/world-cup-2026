import { z } from "zod";

export const predictionSchema = z
  .object({
    matchId: z.string().uuid(),
    homeScore: z.coerce.number().int().min(0).max(20),
    awayScore: z.coerce.number().int().min(0).max(20)
  })
  .strict();

export type PredictionInput = z.infer<typeof predictionSchema>;

export const matchSyncSchema = z
  .object({
    externalId: z.string(),
    homeTeamCode: z.string().min(2).max(4),
    awayTeamCode: z.string().min(2).max(4),
    kickoffAt: z.string().datetime(),
    stage: z.string().min(2),
    venue: z.string().nullable().optional(),
    status: z.enum(["scheduled", "live", "finished", "postponed"]),
    homeScore: z.number().int().nullable(),
    awayScore: z.number().int().nullable()
  })
  .strict();

export type MatchSyncInput = z.infer<typeof matchSyncSchema>;
