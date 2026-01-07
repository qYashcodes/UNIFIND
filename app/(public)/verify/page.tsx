"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { otpSchema } from "@/lib/validation/auth";
import { Button } from "@/components/ui/button";
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { z } from "zod";

type OtpData = z.infer<typeof otpSchema>;

export default function VerifyPage() {
    const router = useRouter();

    const form = useForm<OtpData>({
        resolver: zodResolver(otpSchema),
        defaultValues: {
            otp: "",
        },
    });

    const onSubmit = async (data: OtpData) => {
        // Stub: In real app, verify OTP with backend
        console.log("OTP Submitted:", data.otp);
        toast.success("Email verified successfully!");
        router.push("/feed");
    };

    return (
        <div className="flex items-center justify-center min-h-screen bg-gray-50">
            <Card className="w-full max-w-md">
                <CardHeader>
                    <CardTitle className="text-2xl font-bold text-center">Verify Email</CardTitle>
                    <CardDescription className="text-center">
                        Enter the 6-digit OTP sent to your email.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Form {...form}>
                        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                            <FormField
                                control={form.control}
                                name="otp"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>OTP Code</FormLabel>
                                        <FormControl>
                                            <Input placeholder="123456" maxLength={6} className="text-center text-lg tracking-widest" {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <Button type="submit" className="w-full" disabled={form.formState.isSubmitting}>
                                {form.formState.isSubmitting ? "Verifying..." : "Verify OTP"}
                            </Button>
                        </form>
                    </Form>
                    <div className="mt-4 p-3 bg-yellow-100 border border-yellow-300 rounded text-sm text-yellow-800 text-center">
                        <strong>Testing Mode:</strong> OTP confirmation is currently disabled.
                    </div>

                    <div className="mt-4 text-center text-sm space-y-2">
                        <Button
                            variant="secondary"
                            className="w-full"
                            onClick={() => {
                                toast.info("Skipping verification for testing...");
                                router.push("/feed");
                            }}
                        >
                            Skip Verification (Testing Only)
                        </Button>

                        <div>
                            Didn't receive code?{" "}
                            <button className="text-blue-600 hover:underline" onClick={() => toast.info("Resending OTP...")}>
                                Resend
                            </button>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
