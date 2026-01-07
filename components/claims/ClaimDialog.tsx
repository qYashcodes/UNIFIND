"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { claimSchema, ClaimFormData } from "@/lib/validation/claim";
import { submitClaim } from "@/lib/firebase/claims";
import { useAuth } from "@/lib/context/AuthContext";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { useState } from "react";
import { Loader2 } from "lucide-react";

interface ClaimDialogProps {
    postId: string;
    postTitle: string;
    postAuthorId: string;
}

export function ClaimDialog({ postId, postTitle, postAuthorId }: ClaimDialogProps) {
    const { user } = useAuth();
    const [open, setOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const form = useForm<ClaimFormData>({
        resolver: zodResolver(claimSchema),
        defaultValues: {
            proofDescription: "",
        },
    });

    const onSubmit = async (data: ClaimFormData) => {
        if (!user) {
            toast.error("You must be logged in to claim an item.");
            return;
        }

        try {
            setIsSubmitting(true);
            await submitClaim(postId, postTitle, data, user, postAuthorId);
            toast.success("Claim submitted successfully! Wait for the finder to review.");
            setOpen(false);
            form.reset();
        } catch (error) {
            console.error(error);
            toast.error("Failed to submit claim.");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button size="lg" className="w-full text-lg font-semibold bg-green-600 hover:bg-green-700">
                    It's Mine! (Claim Item)
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                    <DialogTitle>Claim Item: {postTitle}</DialogTitle>
                    <DialogDescription>
                        You are claiming this item. Please describe unique details about it (e.g., wallpaper, scratches, contents) to prove it's yours.
                    </DialogDescription>
                </DialogHeader>

                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                        <FormField
                            control={form.control}
                            name="proofDescription"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Proof Description</FormLabel>
                                    <FormControl>
                                        <Textarea
                                            placeholder="My phone has a crack on the top left corner and a picture of my dog..."
                                            className="min-h-[150px] resize-none"
                                            {...field}
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                                Cancel
                            </Button>
                            <Button type="submit" disabled={isSubmitting}>
                                {isSubmitting && <Loader2 className="mr-2 size-4 animate-spin" />}
                                Submit Claim
                            </Button>
                        </DialogFooter>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    );
}
