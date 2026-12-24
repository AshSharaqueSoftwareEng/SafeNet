import { z } from "zod";

export const updateSubscriptionPlanSchema = z
  .object({
    displayName: z
      .string()
      .min(1, "Display name is required")
      .max(100, "Display name must be at most 100 characters")
      .transform((s) => s.trim())
      .optional(),
    price: z
      .number({ error: "Price must be a number" })
      .int("Price must be a whole number")
      .min(0, "Price cannot be negative")
      .optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "No fields provided to update",
  });

export type UpdateSubscriptionPlanDto = z.infer<typeof updateSubscriptionPlanSchema>;
