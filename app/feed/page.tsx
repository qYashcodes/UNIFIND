"use client";

import { useEffect, useState } from "react";
import { getPosts, Post } from "@/lib/firebase/posts";
import { PostCard } from "@/components/feed/PostCard";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Loader2, Search, PlusCircle, Filter } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useAuth } from "@/lib/context/AuthContext";

export default function FeedPage() {
    const [posts, setPosts] = useState<Post[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState<"all" | "lost" | "found">("all");
    const { user } = useAuth();

    useEffect(() => {
        async function fetchPosts() {
            setLoading(true);
            const data = await getPosts(filter);
            setPosts(data);
            setLoading(false);
        }
        fetchPosts();
    }, [filter]);

    return (
        <div className="min-h-screen pb-32 relative">
            {/* Background Accent */}
            <div className="fixed top-0 left-1/2 -translate-x-1/2 -z-10 w-full h-[600px] bg-gradient-to-b from-sky-500/10 to-transparent blur-[120px]" />

            <div className="container py-16 max-w-7xl mx-auto px-4 sm:px-6">
                <div className="flex flex-col space-y-12">
                    {/* Header & Filters */}
                    <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
                        <div className="space-y-4">
                            <motion.div
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                className="flex items-center space-x-2 text-sky-400"
                            >
                                <Filter className="w-4 h-4" />
                                <span className="text-xs font-bold uppercase tracking-[0.2em]">Discovery</span>
                            </motion.div>
                            <motion.h1
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="text-4xl md:text-5xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-b from-white to-white/60"
                            >
                                Discovery Feed
                            </motion.h1>
                            <p className="text-muted-foreground font-light md:text-lg">Recent reports from the university community.</p>
                        </div>

                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="flex flex-col sm:flex-row gap-4 sm:items-center"
                        >
                            <div className="relative group">
                                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-sky-400 transition-colors" />
                                <input
                                    type="text"
                                    placeholder="Search belongings..."
                                    className="h-12 w-full sm:w-[300px] rounded-2xl glass border-white/5 pl-11 pr-4 text-sm focus:outline-none focus:border-sky-500/50 transition-all font-light"
                                />
                            </div>

                            <Tabs defaultValue="all" className="w-full sm:w-auto" onValueChange={(val) => setFilter(val as any)}>
                                <TabsList className="glass border-white/5 p-1 h-12 rounded-2xl">
                                    <TabsTrigger value="all" className="px-6 rounded-xl data-[state=active]:bg-sky-500 data-[state=active]:text-white font-bold text-xs uppercase tracking-widest transition-all">All</TabsTrigger>
                                    <TabsTrigger value="lost" className="px-6 rounded-xl data-[state=active]:bg-sky-500 data-[state=active]:text-white font-bold text-xs uppercase tracking-widest transition-all">Lost</TabsTrigger>
                                    <TabsTrigger value="found" className="px-6 rounded-xl data-[state=active]:bg-sky-500 data-[state=active]:text-white font-bold text-xs uppercase tracking-widest transition-all">Found</TabsTrigger>
                                </TabsList>
                            </Tabs>
                        </motion.div>
                    </div>

                    {/* Grid Content */}
                    <AnimatePresence mode="wait">
                        {loading ? (
                            <motion.div
                                key="loader"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                className="flex flex-col items-center justify-center py-40 space-y-4"
                            >
                                <Loader2 className="animate-spin h-10 w-10 text-sky-400" />
                                <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground animate-pulse">Syncing Feed</span>
                            </motion.div>
                        ) : posts.length === 0 ? (
                            <motion.div
                                key="empty"
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="glass-card rounded-[40px] py-32 flex flex-col items-center text-center space-y-6"
                            >
                                <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center">
                                    <Search className="h-8 w-8 text-white/20" />
                                </div>
                                <div className="space-y-2">
                                    <h2 className="text-2xl font-bold">No items found</h2>
                                    <p className="text-muted-foreground font-light max-w-sm">We couldn't find any reports matching your current filter.</p>
                                </div>
                                <Button asChild size="lg" className="rounded-2xl bg-sky-500 hover:bg-sky-400 text-white font-bold glow-primary">
                                    <Link href="/post/new">Create Report</Link>
                                </Button>
                            </motion.div>
                        ) : (
                            <motion.div
                                key="grid"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3"
                            >
                                {posts.map((post, idx) => (
                                    <motion.div
                                        key={post.id}
                                        initial={{ opacity: 0, y: 30 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: idx * 0.05 }}
                                    >
                                        <PostCard post={post} />
                                    </motion.div>
                                ))}
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>

            {/* Floating Action Button */}
            <motion.div
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 1, type: "spring", stiffness: 260, damping: 20 }}
                className="fixed bottom-10 right-10 z-40"
            >
                <Button asChild size="lg" className="h-16 w-16 md:h-16 md:w-auto md:px-8 rounded-full bg-sky-500 hover:bg-sky-400 text-white shadow-2xl glow-primary group transition-all hover:scale-110 active:scale-95">
                    <Link href={user ? "/post/new" : "/login?redirect=/post/new"}>
                        <PlusCircle className="h-6 w-6 md:mr-3" />
                        <span className="hidden md:inline font-bold text-lg">Post New Item</span>
                    </Link>
                </Button>
            </motion.div>
        </div>
    );
}
