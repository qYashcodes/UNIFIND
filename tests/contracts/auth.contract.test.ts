import { describe, it, expect } from "vitest";
import { registerSchema } from "../../lib/validation/auth";

describe("Auth Contracts", () => {
    describe("Registration Schema", () => {
        it("should accept valid BPIT emails", () => {
            const validData = {
                email: "student@bpitindia.edu.in",
                password: "Password1!",
                confirmPassword: "Password1!",
            };
            expect(registerSchema.safeParse(validData).success).toBe(true);
        });

        it("should reject non-BPIT emails", () => {
            const invalidData = {
                email: "hacker@gmail.com",
                password: "Password1!",
                confirmPassword: "Password1!",
            };
            const result = registerSchema.safeParse(invalidData);
            expect(result.success).toBe(false);
            if (!result.success) {
                expect(result.error.issues[0].message).toContain("Only @bpitindia.edu.in emails are allowed");
            }
        });

        it("should reject weak passwords", () => {
            const invalidData = {
                email: "student@bpitindia.edu.in",
                password: "weak",
                confirmPassword: "weak",
            };
            const result = registerSchema.safeParse(invalidData);
            expect(result.success).toBe(false);
        });

        it("should reject mismatching passwords", () => {
            const invalidData = {
                email: "student@bpitindia.edu.in",
                password: "Password1!",
                confirmPassword: "Password2!",
            };
            const result = registerSchema.safeParse(invalidData);
            expect(result.success).toBe(false);
            if (!result.success) {
                expect(result.error.issues[0].message).toContain("Passwords do not match");
            }
        });
    });
});
