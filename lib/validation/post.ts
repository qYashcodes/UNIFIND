import { z } from "zod";

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp"];

const TYPES = ["lost", "found"] as const;
const CATEGORIES = [
    "electronics",
    "books",
    "accessories",
    "clothing",
    "ids",
    "keys",
    "bags",
    "wallets",
    "other",
] as const;
const LOCATIONS = [
    "library",
    "canteen",
    "block_a",
    "block_b",
    "block_c",
    "sports_ground",
    "parking",
    "admin_block",
    "auditorium",
    "other",
] as const;

export const postSchema = z.object({
    title: z
        .string()
        .min(5, { message: "Title must be at least 5 characters" })
        .max(100, { message: "Title cannot exceed 100 characters" }),
    description: z
        .string()
        .min(20, { message: "Description must be at least 20 characters" })
        .max(1000, { message: "Description cannot exceed 1000 characters" }),
    type: z.enum(TYPES),
    category: z.enum(CATEGORIES),
    location: z.enum(LOCATIONS),
    images: z
        .custom<FileList>()
        .refine((files) => {
            // We can't easily access the sibling 'type' field here in a simple refinement without using superRefine on the object.
            // Instead, we'll allow empty files here and handle the conditional logic in the form or superRefine.
            // Limitation: Zod refinements on fields don't see other fields.
            // Let's relax this strictly to "Max 5" and "Size/Type checks if present".
            // We will enforce "Found -> Image Required" in the Page component or use refined Zod object.
            return true;
        })
        .refine((files) => !files || files.length <= 5, "Maximum 5 images allowed")
        .refine(
            (files) => Array.from(files ?? []).every((file) => file.size <= MAX_FILE_SIZE),
            `Max file size is 5MB.`
        )
        .refine(
            (files) => Array.from(files ?? []).every((file) => ACCEPTED_IMAGE_TYPES.includes(file.type)),
            "Only .jpg, .jpeg, .png and .webp formats are supported."
        )
        .optional(),
}).superRefine((data, ctx) => {
    if (data.type === "found" && (!data.images || data.images.length === 0)) {
        ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "Found items must have at least one image.",
            path: ["images"],
        });
    }
});

export type PostFormData = z.infer<typeof postSchema>;
