"use client";

import { useEffect, useState } from "react";
import { getPosts, Post } from "@/lib/firebase/posts";
import { PostCard } from "@/components/feed/PostCard";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Loader2, Search } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function FeedPage() {
    const [posts, setPosts] = useState<Post[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState<"all" | "lost" | "found">("all");

    useEffect(() => {
        async function fetchPosts() {
            // Small delay to show loader (and allow animations to trigger fresh)
            setLoading(true);
            const data = await getPosts(filter);
            setPosts(data);
            setLoading(false);
        }
        fetchPosts();
    }, [filter]);

    const container = {
        hidden: { opacity: 0 },
        show: {
            opacity: 1,
            transition: {
                staggerChildren: 0.1
            }
        }
    };

    const item = {
        hidden: { opacity: 0, y: 20 },
        show: { opacity: 1, y: 0 }
    };

    return (
        <div className="container py-8 max-w-6xl">
            <div className="flex flex-col md:flex-row items-center justify-between mb-8 gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Campus Feed</h1>
                    <p className="text-muted-foreground">Recent lost and found items from the community.</p>
                </div>

                <Tabs defaultValue="all" className="w-[400px]" onValueChange={(val) => setFilter(val as any)}>
                    <TabsList className="grid w-full grid-cols-3">
                        <TabsTrigger value="all">All</TabsTrigger>
                        <TabsTrigger value="lost">Lost</TabsTrigger>
                        <TabsTrigger value="found">Found</TabsTrigger>
                    </TabsList>
                </Tabs>
            </div>

            {loading ? (
                <div className="flex justify-center py-20">
                    <Loader2 className="animate-spin h-10 w-10 text-primary" />
                </div>
            ) : posts.length === 0 ? (
                <div className="text-center py-20 bg-muted/30 rounded-lg">
                    <Search className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                    <h3 className="text-xl font-semibold">No items found</h3>
                    <p className="text-muted-foreground">Be the first to create a post!</p>
                </div>
            ) : (
                <motion.div
                    className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
                    variants={container}
                    initial="hidden"
                    animate="show"
                >
                    <AnimatePresence mode="popLayout">
                        {posts.map((post) => (
                            <motion.div key={post.id} variants={item} layout>
                                <PostCard post={post} />
                            </motion.div>
                        ))}
                    </AnimatePresence>
                </motion.div>
            )}
        </div>
    );
}
