"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { submitFoundReport } from "@/lib/firebase/claims";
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
import { Loader2, CheckCircle2 } from "lucide-react";

const foundReportSchema = z.object({
    message: z.string().min(10, "Please provide more details (at least 10 chars)."),
});

type FoundReportData = z.infer<typeof foundReportSchema>;

interface FoundItDialogProps {
    postId: string;
    postTitle: string;
    postAuthorId: string;
}

export function FoundItDialog({ postId, postTitle, postAuthorId }: FoundItDialogProps) {
    const { user } = useAuth();
    const [open, setOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const form = useForm<FoundReportData>({
        resolver: zodResolver(foundReportSchema),
        defaultValues: {
            message: "",
        },
    });

    const onSubmit = async (data: FoundReportData) => {
        if (!user) {
            toast.error("You must be logged in to report an item.");
            return;
        }

        try {
            setIsSubmitting(true);
            await submitFoundReport(postId, postTitle, data.message, user, postAuthorId);
            toast.success("Great job! The owner has been notified.");
            setOpen(false);
            form.reset();
        } catch (error) {
            console.error(error);
            toast.error("Failed to submit report.");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button size="lg" className="w-full text-lg font-semibold bg-blue-600 hover:bg-blue-700">
                    <CheckCircle2 className="mr-2 h-5 w-5" />
                    I Found This!
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                    <DialogTitle>Report Found Item: {postTitle}</DialogTitle>
                    <DialogDescription>
                        Awesome! You've potentially found this lost item. Please let the owner know where it is or how to contact you.
                    </DialogDescription>
                </DialogHeader>

                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                        <FormField
                            control={form.control}
                            name="message"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Message to Owner</FormLabel>
                                    <FormControl>
                                        <Textarea
                                            placeholder="I found this exact bag in the Canteen. I left it with the guard..."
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
                                Notify Owner
                            </Button>
                        </DialogFooter>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    );
}
