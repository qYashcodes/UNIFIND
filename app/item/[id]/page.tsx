"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { getPostById, Post } from "@/lib/firebase/posts";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Carousel,
    CarouselContent,
    CarouselItem,
    CarouselNext,
    CarouselPrevious,
} from "@/components/ui/carousel";
import { Card } from "@/components/ui/card";
import { formatDistanceToNow } from "date-fns";
import { MapPin, Calendar, Tag, ArrowLeft, Loader2, AlertTriangle, Share2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { ClaimDialog } from "@/components/claims/ClaimDialog";
import { useAuth } from "@/lib/context/AuthContext";
import { CommentSection } from "@/components/comments/CommentSection";
import { FoundItDialog } from "@/components/claims/FoundItDialog";
import { motion } from "framer-motion";

export default function PostDetailPage() {
    const { id } = useParams();
    const router = useRouter();
    const { user } = useAuth();
    const [post, setPost] = useState<Post | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchPost() {
            if (!id) return;
            try {
                setLoading(true);
                const data = await getPostById(id as string);
                setPost(data);
            } catch (error) {
                console.error(error);
            } finally {
                setLoading(false);
            }
        }
        fetchPost();
    }, [id]);

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen gap-6 bg-[#020617]">
                <Loader2 className="animate-spin size-12 text-sky-400" />
                <span className="text-xs font-bold uppercase tracking-[0.3em] text-muted-foreground animate-pulse">Retrieving Data</span>
            </div>
        );
    }

    if (!post) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen gap-8 bg-[#020617] px-4">
                <div className="w-24 h-24 rounded-full bg-rose-500/10 flex items-center justify-center glow-destructive">
                    <AlertTriangle className="text-rose-400 size-10" />
                </div>
                <div className="text-center space-y-2">
                    <h1 className="text-3xl font-bold tracking-tight">Post Not Found</h1>
                    <p className="text-muted-foreground font-light">This report may have been removed or doesn't exist.</p>
                </div>
                <Button asChild variant="ghost" className="rounded-2xl glass border-white/5 px-8 h-12 hover:bg-white/5">
                    <Link href="/feed">
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        Back to Discovery
                    </Link>
                </Button>
            </div>
        );
    }

    const isFound = post.type === "found";

    return (
        <div className="min-h-screen pb-20 relative">
            <div className="absolute top-0 right-0 -z-10 w-full h-[600px] bg-gradient-to-l from-sky-500/5 to-transparent blur-[120px]" />

            <div className="container max-w-6xl py-12 mx-auto px-4">
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-center justify-between mb-10"
                >
                    <Button
                        variant="ghost"
                        className="rounded-xl glass border-white/5 hover:bg-white/5 text-sky-400 font-semibold px-4"
                        onClick={() => router.back()}
                    >
                        <ArrowLeft className="mr-2 size-4" />
                        Back to Feed
                    </Button>
                    <Button variant="ghost" size="icon" className="rounded-xl glass border-white/5 text-foreground/70">
                        <Share2 className="size-4" />
                    </Button>
                </motion.div>

                <div className="grid gap-12 lg:grid-cols-2 mt-8">
                    {/* Left Col: Images */}
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.1 }}
                        className="space-y-6"
                    >
                        <Card className="overflow-hidden glass-card border-white/10 p-2">
                            <div className="relative aspect-square rounded-2xl overflow-hidden bg-[#020617]/50">
                                {post.images && post.images.length > 0 ? (
                                    <Carousel className="w-full h-full group">
                                        <CarouselContent>
                                            {post.images.map((url, index) => (
                                                <CarouselItem key={index}>
                                                    <div className="relative w-full h-full aspect-square">
                                                        <Image
                                                            src={url}
                                                            alt={`${post.title} - Image ${index + 1}`}
                                                            fill
                                                            className="object-cover group-hover:scale-105 transition-transform duration-700"
                                                        />
                                                    </div>
                                                </CarouselItem>
                                            ))}
                                        </CarouselContent>
                                        {post.images.length > 1 && (
                                            <>
                                                <CarouselPrevious className="left-4 bg-white/10 backdrop-blur-md border-0 text-white hover:bg-white/20" />
                                                <CarouselNext className="right-4 bg-white/10 backdrop-blur-md border-0 text-white hover:bg-white/20" />
                                            </>
                                        )}
                                    </Carousel>
                                ) : (
                                    <div className="flex flex-col items-center justify-center w-full h-full text-white/10 space-y-4">
                                        <div className="w-20 h-20 rounded-full border-2 border-dashed border-white/5 flex items-center justify-center">
                                            <Tag className="size-8" />
                                        </div>
                                        <span className="text-xs uppercase tracking-widest font-bold">No Metadata Image</span>
                                    </div>
                                )}
                            </div>
                        </Card>
                    </motion.div>

                    {/* Right Col: Details */}
                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.2 }}
                        className="space-y-10"
                    >
                        <div className="space-y-6">
                            <div className="flex items-center gap-4">
                                <Badge
                                    className={`px-4 py-1.5 rounded-full border-0 text-[10px] font-bold uppercase tracking-widest shadow-2xl ${isFound
                                            ? 'bg-emerald-500/20 text-emerald-400 glow-success'
                                            : 'bg-rose-500/20 text-rose-400 glow-destructive'
                                        }`}
                                    variant="outline"
                                >
                                    {post.type}
                                </Badge>
                                <div className="flex items-center text-xs text-muted-foreground font-light">
                                    <Calendar className="mr-2 h-3.5 w-3.5 text-sky-400" />
                                    {post.createdAt ? formatDistanceToNow(post.createdAt.toDate(), { addSuffix: true }) : "Just now"}
                                </div>
                            </div>
                            <h1 className="text-4xl md:text-5xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-b from-white to-white/60 leading-tight">
                                {post.title}
                            </h1>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="glass-card p-5 rounded-2xl border-white/5 space-y-2">
                                <div className="flex items-center text-sky-400 mb-1">
                                    <MapPin className="size-4 mr-2" />
                                    <span className="text-[10px] uppercase font-bold tracking-widest text-muted-foreground">Location</span>
                                </div>
                                <p className="text-lg font-semibold capitalize bg-clip-text text-transparent bg-gradient-to-r from-white to-white/70">
                                    {post.location.replace("_", " ")}
                                </p>
                            </div>
                            <div className="glass-card p-5 rounded-2xl border-white/5 space-y-2">
                                <div className="flex items-center text-emerald-400 mb-1">
                                    <Tag className="size-4 mr-2" />
                                    <span className="text-[10px] uppercase font-bold tracking-widest text-muted-foreground">Category</span>
                                </div>
                                <p className="text-lg font-semibold capitalize bg-clip-text text-transparent bg-gradient-to-r from-white to-white/70">
                                    {post.category}
                                </p>
                            </div>
                        </div>

                        <div className="space-y-4">
                            <h3 className="text-xs uppercase font-bold tracking-[0.3em] text-sky-400/80">Description Details</h3>
                            <p className="leading-relaxed text-muted-foreground font-light text-lg whitespace-pre-line bg-white/5 p-6 rounded-3xl border border-white/5">
                                {post.description}
                            </p>
                        </div>

                        <div className="pt-8 space-y-4">
                            {user && user.uid !== post.authorId && isFound ? (
                                <ClaimDialog postId={post.id} postTitle={post.title} postAuthorId={post.authorId} />
                            ) : null}
                            {user && user.uid !== post.authorId && !isFound && (
                                <FoundItDialog postId={post.id} postTitle={post.title} postAuthorId={post.authorId} />
                            )}

                            {!user && (
                                <Button asChild size="lg" className="w-full h-14 rounded-2xl bg-sky-500 hover:bg-sky-400 text-white font-bold text-lg glow-primary">
                                    <Link href={`/login?redirect=/item/${post.id}`}>Authenticate to Claim</Link>
                                </Button>
                            )}
                            <p className="text-xs text-center text-muted-foreground font-light tracking-wide">
                                All interactions are secured and encrypted for your safety.
                            </p>
                        </div>
                    </motion.div>
                </div>

                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="mt-20 pt-12 border-t border-white/5"
                >
                    <div className="flex items-center space-x-2 text-sky-400 mb-8">
                        <span className="text-xs font-bold uppercase tracking-[0.3em]">Communication Portal</span>
                    </div>
                    <div className="glass-card rounded-[40px] p-8 border-white/5">
                        <CommentSection postId={post.id} />
                    </div>
                </motion.div>
            </div>
        </div>
    );
}
