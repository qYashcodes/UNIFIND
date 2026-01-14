"use client";

import { Post } from "@/lib/firebase/posts";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDistanceToNow } from "date-fns";
import Link from "next/link";
import { MapPin, ArrowRight, Calendar } from "lucide-react";
import { motion } from "framer-motion";

interface PostCardProps {
    post: Post;
}

export function PostCard({ post }: PostCardProps) {
    const isFound = post.type === 'found';

    return (
        <motion.div
            whileHover={{ y: -8, scale: 1.02 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            className="h-full"
        >
            <Card className="h-full overflow-hidden glass-card border-white/5 group hover:border-white/10">
                <CardHeader className="p-0 relative">
                    <div className="relative aspect-video w-full overflow-hidden bg-white/5">
                        <div className="absolute top-4 left-4 z-20">
                            <Badge
                                className={`px-3 py-1 rounded-full border-0 text-[10px] font-bold uppercase tracking-widest shadow-2xl ${isFound
                                        ? 'bg-emerald-500/20 text-emerald-400 glow-success'
                                        : 'bg-rose-500/20 text-rose-400 glow-destructive'
                                    }`}
                                variant="outline"
                            >
                                {post.type}
                            </Badge>
                        </div>

                        {post.images && post.images.length > 0 ? (
                            <img
                                src={post.images[0]}
                                alt={post.title}
                                className="h-full w-full object-cover grayscale-[0.3] group-hover:grayscale-0 group-hover:scale-110 transition-all duration-700"
                            />
                        ) : (
                            <div className="flex h-full w-full items-center justify-center text-white/20">
                                <span className="text-xs uppercase tracking-widest font-semibold">No Preview</span>
                            </div>
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-[#020617] via-transparent to-transparent opacity-60" />
                    </div>
                </CardHeader>

                <CardContent className="p-6 space-y-4">
                    <div className="space-y-2">
                        <CardTitle className="line-clamp-1 text-xl font-bold text-white group-hover:text-sky-400 transition-colors">
                            {post.title}
                        </CardTitle>
                        <div className="flex flex-wrap gap-3 items-center text-xs text-muted-foreground font-medium">
                            <div className="flex items-center">
                                <MapPin className="mr-1.5 h-3.5 w-3.5 text-sky-400" />
                                <span className="capitalize">{post.location.replace("_", " ")}</span>
                            </div>
                            <div className="flex items-center border-l border-white/10 pl-3">
                                <Calendar className="mr-1.5 h-3.5 w-3.5 text-sky-400" />
                                <span>{post.createdAt ? formatDistanceToNow(post.createdAt.toDate(), { addSuffix: true }) : "Just now"}</span>
                            </div>
                        </div>
                    </div>
                    <p className="line-clamp-2 text-sm text-muted-foreground/80 leading-relaxed font-light">
                        {post.description}
                    </p>
                </CardContent>

                <CardFooter className="p-6 pt-0">
                    <Button asChild variant="ghost" className="w-full h-11 rounded-xl glass border-white/5 hover:bg-white/10 text-sky-400 font-bold tracking-wide transition-all group/btn">
                        <Link href={`/item/${post.id}`} className="flex items-center justify-center">
                            Explore Details
                            <ArrowRight className="ml-2 h-4 w-4 group-hover/btn:translate-x-1 transition-transform" />
                        </Link>
                    </Button>
                </CardFooter>
            </Card>
        </motion.div>
    );
}
