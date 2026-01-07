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
import { Card, CardContent } from "@/components/ui/card";
import { formatDistanceToNow } from "date-fns";
import { MapPin, Calendar, Tag, ArrowLeft, Loader2, AlertTriangle } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { ClaimDialog } from "@/components/claims/ClaimDialog";
import { useAuth } from "@/lib/context/AuthContext";
import { toast } from "sonner";
import { CommentSection } from "@/components/comments/CommentSection";
import { FoundItDialog } from "@/components/claims/FoundItDialog";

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
            <div className="flex items-center justify-center min-h-screen">
                <Loader2 className="animate-spin size-8 text-primary" />
            </div>
        );
    }

    if (!post) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen gap-4">
                <AlertTriangle className="text-yellow-500 size-12" />
                <h1 className="text-2xl font-bold">Post Not Found</h1>
                <Button asChild variant="outline">
                    <Link href="/feed">Back to Feed</Link>
                </Button>
            </div>
        );
    }

    const isFound = post.type === "found";

    return (
        <div className="container max-w-4xl py-10 mx-auto">
            <Button
                variant="ghost"
                className="mb-6 pl-0 hover:bg-transparent hover:text-primary"
                onClick={() => router.back()}
            >
                <ArrowLeft className="mr-2 size-4" />
                Back to Feed
            </Button>

            <div className="grid gap-8 md:grid-cols-2">
                {/* Left Col: Images */}
                <div className="space-y-4">
                    <Card className="overflow-hidden border-2">
                        <div className="relative aspect-square bg-muted">
                            {post.images && post.images.length > 0 ? (
                                <Carousel className="w-full h-full">
                                    <CarouselContent>
                                        {post.images.map((url, index) => (
                                            <CarouselItem key={index}>
                                                <div className="relative w-full h-full aspect-square">
                                                    <Image
                                                        src={url}
                                                        alt={`${post.title} - Image ${index + 1}`}
                                                        fill
                                                        className="object-cover"
                                                    />
                                                </div>
                                            </CarouselItem>
                                        ))}
                                    </CarouselContent>
                                    {post.images.length > 1 && (
                                        <>
                                            <CarouselPrevious className="left-2" />
                                            <CarouselNext className="right-2" />
                                        </>
                                    )}
                                </Carousel>
                            ) : (
                                <div className="flex items-center justify-center w-full h-full text-muted-foreground">
                                    No Image
                                </div>
                            )}
                        </div>
                    </Card>
                </div>

                {/* Right Col: Details */}
                <div className="space-y-6">
                    <div>
                        <div className="flex items-center gap-3 mb-2">
                            <Badge
                                className={`px-3 py-1 text-sm font-semibold uppercase tracking-wide
                  ${isFound ? "bg-green-500 hover:bg-green-600" : "bg-red-500 hover:bg-red-600"}`}
                            >
                                {post.type}
                            </Badge>
                            <span className="text-sm text-muted-foreground">
                                Posted {post.createdAt ? formatDistanceToNow(post.createdAt.toDate(), { addSuffix: true }) : "Just now"}
                            </span>
                        </div>
                        <h1 className="text-3xl font-bold leading-tight">{post.title}</h1>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="flex items-center gap-3 p-3 rounded-lg bg-secondary/50">
                            <MapPin className="text-primary size-5" />
                            <div>
                                <p className="text-xs font-medium text-muted-foreground">Location</p>
                                <p className="font-semibold capitalize">{post.location.replace("_", " ")}</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3 p-3 rounded-lg bg-secondary/50">
                            <Tag className="text-primary size-5" />
                            <div>
                                <p className="text-xs font-medium text-muted-foreground">Category</p>
                                <p className="font-semibold capitalize">{post.category}</p>
                            </div>
                        </div>
                    </div>

                    <div>
                        <h3 className="mb-2 text-lg font-semibold">Description</h3>
                        <p className="leading-relaxed text-muted-foreground whitespace-pre-line">
                            {post.description}
                        </p>
                    </div>

                    <div className="pt-6 border-t">
                        {user && user.uid !== post.authorId && isFound ? (
                            <ClaimDialog postId={post.id} postTitle={post.title} postAuthorId={post.authorId} />
                        ) : null}
                        {user && user.uid !== post.authorId && !isFound && (
                            <FoundItDialog postId={post.id} postTitle={post.title} postAuthorId={post.authorId} />
                        )}

                        {!user && (
                            <Button asChild size="lg" className="w-full">
                                <Link href={`/login?redirect=/item/${post.id}`}>Login to Claim</Link>
                            </Button>
                        )}
                        <p className="mt-2 text-xs text-center text-muted-foreground">
                            Clicking this will start the verification process.
                        </p>
                    </div>

                    <div className="pt-6 border-t">
                        <CommentSection postId={post.id} />
                    </div>
                </div>
            </div>
        </div>
    );
}
