import { z } from "zod";

export const claimSchema = z.object({
    proofDescription: z
        .string()
        .min(20, { message: "Please provide a detailed description (at least 20 chars)." })
        .max(500, { message: "Description cannot exceed 500 characters." }),
});

export type ClaimFormData = z.infer<typeof claimSchema>;
