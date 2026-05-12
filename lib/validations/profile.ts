import { z } from "zod";

export const profileSchema = z
  .object({
    username: z
      .string()
      .trim()
      .min(3, "El usuario debe tener al menos 3 caracteres.")
      .max(32, "El usuario debe tener 32 caracteres o menos.")
      .regex(/^[a-zA-Z0-9_]+$/, "Usa solo letras, números y guiones bajos."),
    displayName: z.string().trim().max(80).nullable().optional(),
    favoriteTeam: z.string().trim().max(80).nullable().optional(),
    avatarUrl: z.string().trim().url().nullable().optional().or(z.literal(""))
  })
  .strict();

export type ProfileInput = z.infer<typeof profileSchema>;
