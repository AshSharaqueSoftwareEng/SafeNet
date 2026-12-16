import { z } from "zod";

export const createUserSchema = z
  .object({
    username: z.string().optional(),
    email: z.email("Invalid email address"),
    firstName: z.string().min(1, "First name is required"),
    lastName: z.string().optional(),
    password: z.string().min(6, "Password must be at least 6 characters"),
    confirmPassword: z.string().optional(),
    role: z.enum(["student", "organization"]).default("student"),
    organizationId: z.number().optional().nullable(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export type CreateUserDto = z.infer<typeof createUserSchema>;

export const loginUserSchema = z.object({
  username: z.string().min(1, "Email is required"),
  password: z.string().min(1, "Password required"),
});
