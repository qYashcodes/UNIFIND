import { z } from "zod";

export const registerSchema = z
    .object({
        email: z
            .string()
            .email({ message: "Invalid email address" })
            .refine((email) => email.endsWith("@bpitindia.edu.in"), {
                message: "Only @bpitindia.edu.in emails are allowed",
            }),
        password: z
            .string()
            .min(8, { message: "Password must be at least 8 characters" })
            .regex(/[A-Z]/, { message: "Password must contain at least one uppercase letter" })
            .regex(/[0-9]/, { message: "Password must contain at least one number" })
            .regex(/[^a-zA-Z0-9]/, { message: "Password must contain at least one special character" }),
        confirmPassword: z.string(),
    })
    .refine((data) => data.password === data.confirmPassword, {
        message: "Passwords do not match",
        path: ["confirmPassword"],
    });

export const loginSchema = z.object({
    email: z.string().email({ message: "Invalid email address" }),
    password: z.string().min(1, { message: "Password is required" }),
});

export const otpSchema = z.object({
    otp: z.string().length(6, { message: "OTP must be exactly 6 digits" }),
});
