"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { registerSchema } from "@/lib/validation/auth";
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
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { z } from "zod";
import { motion } from "framer-motion";

type RegisterData = z.infer<typeof registerSchema>;

export default function RegisterPage() {
    const { register } = useAuth();
    const router = useRouter();

    const form = useForm<RegisterData>({
        resolver: zodResolver(registerSchema),
        defaultValues: {
            email: "",
            password: "",
            confirmPassword: "",
        },
    });

    const onSubmit = async (data: RegisterData) => {
        try {
            await register(data);
            toast.success("Account created! Please verify your email.");
            router.push("/verify");
        } catch (error: any) {
            toast.error(error.message || "Something went wrong.");
        }
    };

    return (
        <div className="flex items-center justify-center min-h-screen bg-[#020617] px-4 py-20 relative overflow-hidden">
            {/* Background elements */}
            <div className="absolute top-1/4 -right-20 w-[400px] h-[400px] bg-sky-500/10 rounded-full blur-[100px]" />
            <div className="absolute bottom-1/4 -left-20 w-[400px] h-[400px] bg-emerald-500/5 rounded-full blur-[100px]" />

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
            >
                <Card className="w-full max-w-md glass-card border-white/10 rounded-[40px] overflow-hidden p-4">
                    <CardHeader className="space-y-4 pt-8 pb-4">
                        <div className="w-16 h-16 rounded-3xl bg-emerald-500/10 flex items-center justify-center mx-auto mb-2 border border-emerald-500/20 glow-success">
                            <span className="text-2xl font-black text-emerald-400">J</span>
                        </div>
                        <div className="space-y-1">
                            <CardTitle className="text-3xl font-bold tracking-tight text-center text-white">Join Unifind</CardTitle>
                            <CardDescription className="text-center font-light text-muted-foreground">
                                Experience the future of campus recovery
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
                                            <FormLabel className="text-xs uppercase font-bold text-sky-400/80 tracking-widest ml-1">Institutional Email</FormLabel>
                                            <FormControl>
                                                <Input
                                                    placeholder="student@bpitindia.edu.in"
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
                                            <FormLabel className="text-xs uppercase font-bold text-sky-400/80 tracking-widest ml-1">Universal Key</FormLabel>
                                            <FormControl>
                                                <Input
                                                    type="password"
                                                    placeholder="Min 8 characters"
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
                                    name="confirmPassword"
                                    render={({ field }) => (
                                        <FormItem className="space-y-1.5">
                                            <FormLabel className="text-xs uppercase font-bold text-sky-400/80 tracking-widest ml-1">Verify Key</FormLabel>
                                            <FormControl>
                                                <Input
                                                    type="password"
                                                    placeholder="Confirm security key"
                                                    className="h-12 bg-white/5 border-white/10 rounded-2xl focus:border-sky-500/50 focus:ring-sky-500/5 transition-all text-white placeholder:text-white/20"
                                                    {...field}
                                                />
                                            </FormControl>
                                            <FormMessage className="text-[10px] text-rose-400" />
                                        </FormItem>
                                    )}
                                />
                                <Button type="submit" className="w-full h-14 bg-emerald-500 hover:bg-emerald-400 text-white font-bold text-lg rounded-2xl transition-all glow-success hover:scale-[1.02] active:scale-95" disabled={form.formState.isSubmitting}>
                                    {form.formState.isSubmitting ? "Generating Credentials..." : "Initiate Account"}
                                </Button>
                            </form>
                        </Form>
                        <div className="text-center text-sm font-light text-muted-foreground space-y-4">
                            <div className="h-px bg-white/5 w-full flex items-center justify-center">
                                <span className="bg-[#020617] px-4 text-[10px] uppercase font-bold tracking-widest opacity-50">Member Already?</span>
                            </div>
                            <Link href="/login" className="inline-block text-sky-400 font-bold hover:text-sky-300 hover:underline underline-offset-8 transition-all">
                                Authenticate Now
                            </Link>
                        </div>
                    </CardContent>
                </Card>
            </motion.div>
        </div>
    );
}
