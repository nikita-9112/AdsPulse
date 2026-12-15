import { z } from "zod";

export const updateInsightStatusSchema = z.object({
  status: z.enum(["REVIEWED", "DISMISSED"], {
    message: "Status must be REVIEWED or DISMISSED",
  }),
});

export type UpdateInsightStatusInput = z.infer<
  typeof updateInsightStatusSchema
>;