"use client";

import { useForm } from "react-hook-form";
import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import { loginSchema } from "@/lib/validation/auth";
import { useAuth } from "@/lib/context/AuthContext";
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
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { z } from "zod";
import { Suspense } from "react";
import { motion } from "framer-motion";

type LoginData = z.infer<typeof loginSchema>;

function LoginForm() {
    const { login } = useAuth();
    const router = useRouter();
    const searchParams = useSearchParams();
    const redirectUrl = searchParams.get("redirect") || "/feed";

    const form = useForm<LoginData>({
        resolver: zodResolver(loginSchema),
        defaultValues: {
            email: "",
            password: "",
        },
    });

    const onSubmit = async (data: LoginData) => {
        try {
            await login(data);
            toast.success("Welcome back!");

            if (data.email === "admin@bpitindia.edu.in") {
                router.push("/admin");
            } else {
                router.push(searchParams.get("redirect") || "/feed");
            }
        } catch (error: any) {
            toast.error(error.message || "Invalid credentials.");
        }
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
        >
            <Card className="w-full max-w-md glass-card border-white/10 rounded-[40px] overflow-hidden p-4">
                <CardHeader className="space-y-4 pt-8 pb-4">
                    <div className="w-16 h-16 rounded-3xl bg-sky-500/10 flex items-center justify-center mx-auto mb-2 border border-sky-500/20 glow-primary">
                        <span className="text-2xl font-black text-sky-400">U</span>
                    </div>
                    <div className="space-y-1">
                        <CardTitle className="text-3xl font-bold tracking-tight text-center text-white">Log in</CardTitle>
                        <CardDescription className="text-center font-light text-muted-foreground">
                            Access your premium campus dashboard
                        </CardDescription>
                    </div>
                </CardHeader>
                <CardContent className="space-y-6 pb-8">
                    <Form {...form}>
                        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
                            <FormField
                                control={form.control}
                                name="email"
                                render={({ field }) => (
                                    <FormItem className="space-y-1.5">
                                        <FormLabel className="text-xs uppercase font-bold text-sky-400/80 tracking-widest ml-1">Campus Email</FormLabel>
                                        <FormControl>
                                            <Input
                                                placeholder="name@university.edu"
                                                className="h-12 bg-white/5 border-white/10 rounded-2xl focus:border-sky-500/50 focus:ring-sky-500/5 transition-all text-white placeholder:text-white/20"
                                                {...field}
                                            />
                                        </FormControl>
                                        <FormMessage className="text-[10px] text-rose-400" />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="password"
                                render={({ field }) => (
                                    <FormItem className="space-y-1.5">
                                        <FormLabel className="text-xs uppercase font-bold text-sky-400/80 tracking-widest ml-1">Security Key</FormLabel>
                                        <FormControl>
                                            <Input
                                                type="password"
                                                placeholder="••••••••"
                                                className="h-12 bg-white/5 border-white/10 rounded-2xl focus:border-sky-500/50 focus:ring-sky-500/5 transition-all text-white placeholder:text-white/20"
                                                {...field}
                                            />
                                        </FormControl>
                                        <FormMessage className="text-[10px] text-rose-400" />
                                    </FormItem>
                                )}
                            />
                            <Button type="submit" className="w-full h-14 bg-sky-500 hover:bg-sky-400 text-white font-bold text-lg rounded-2xl transition-all glow-primary hover:scale-[1.02] active:scale-95" disabled={form.formState.isSubmitting}>
                                {form.formState.isSubmitting ? "Authenticating..." : "Continue to Dashboard"}
                            </Button>
                        </form>
                    </Form>
                    <div className="text-center text-sm font-light text-muted-foreground space-y-4">
                        <div className="h-px bg-white/5 w-full flex items-center justify-center">
                            <span className="bg-[#020617] px-4 text-[10px] uppercase font-bold tracking-widest opacity-50">New Member?</span>
                        </div>
                        <Link href="/register" className="inline-block text-sky-400 font-bold hover:text-sky-300 hover:underline underline-offset-8 transition-all">
                            Create Premium Account
                        </Link>
                    </div>
                </CardContent>
            </Card>
        </motion.div>
    );
}

export default function LoginPage() {
    return (
        <div className="flex items-center justify-center min-h-screen bg-[#020617] px-4 py-20 relative overflow-hidden">
            {/* Background elements */}
            <div className="absolute top-1/4 -left-20 w-[400px] h-[400px] bg-sky-500/10 rounded-full blur-[100px]" />
            <div className="absolute bottom-1/4 -right-20 w-[400px] h-[400px] bg-emerald-500/5 rounded-full blur-[100px]" />

            <Suspense fallback={<div className="text-center text-xs font-bold uppercase tracking-[0.3em] text-sky-400 animate-pulse">Syncing...</div>}>
                <LoginForm />
            </Suspense>
        </div>
    );
}
