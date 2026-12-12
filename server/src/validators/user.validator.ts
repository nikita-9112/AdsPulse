import { z } from "zod";

export const createUserSchema = z.object({
  email: z
    .string()
    .trim()
    .email("Please enter a valid email address")
    .max(320),

  displayName: z
    .string()
    .trim()
    .min(2, "Name must contain at least 2 characters")
    .max(160)
    .optional(),
});

export type CreateUserInput = z.infer<typeof createUserSchema>;