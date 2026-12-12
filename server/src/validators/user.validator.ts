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

    password: z
    .string()
    .min(8, "Password must contain at least 8 characters")
    .refine(
      (password) => Buffer.byteLength(password, "utf8") <= 72,
      "Password must not exceed 72 bytes"
    ),
});

export const loginUserSchema = z.object({
  email: z
    .string()
    .trim()
    .email("Please enter a valid email address")
    .max(320),

  password: z
    .string()
    .min(1, "Password is required"),
});

export type LoginUserInput = z.infer<typeof loginUserSchema>;

export type CreateUserInput = z.infer<typeof createUserSchema>;