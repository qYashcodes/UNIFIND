import { Post } from "@/lib/firebase/posts";
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDistanceToNow } from "date-fns";
import Link from "next/link";
import { MapPin, ArrowRight } from "lucide-react";

interface PostCardProps {
    post: Post;
}

export function PostCard({ post }: PostCardProps) {
    return (
        <Card className="h-full overflow-hidden hover:shadow-xl transition-all duration-300 group border-border/50 bg-white/50 backdrop-blur-sm dark:bg-slate-900/50 hover:border-primary/50 hover:-translate-y-1 rounded-xl">
            <CardHeader className="p-0">
                <div className="relative aspect-video w-full overflow-hidden bg-muted">
                    <div className="absolute top-3 left-3 z-10 flex gap-2">
                        <Badge
                            variant={post.type === 'lost' ? "destructive" : "default"}
                            className={`shadow-md uppercase tracking-wider text-[10px] font-bold ${post.type === 'found' ? 'bg-green-600 hover:bg-green-700' : ''}`}
                        >
                            {post.type}
                        </Badge>
                        <Badge variant="secondary" className="shadow-md bg-white/90 text-slate-800 backdrop-blur-md uppercase text-[10px] font-bold tracking-wider">
                            {post.category}
                        </Badge>
                    </div>

                    {post.images && post.images.length > 0 ? (
                        <img
                            src={post.images[0]}
                            alt={post.title}
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                        />
                    ) : (
                        <div className="flex h-full w-full items-center justify-center bg-secondary/30">
                            <span className="text-muted-foreground font-medium">No Image</span>
                        </div>
                    )}
                </div>
            </CardHeader>
            <CardContent className="p-5">
                <div className="flex justify-between items-start mb-2">
                    <div className="space-y-1">
                        <CardTitle className="line-clamp-1 text-lg font-bold group-hover:text-primary transition-colors">
                            {post.title}
                        </CardTitle>
                        <div className="flex items-center text-xs text-muted-foreground font-medium">
                            <MapPin className="mr-1 h-3 w-3 text-primary" />
                            <span className="capitalize">{post.location.replace("_", " ")}</span>
                        </div>
                    </div>
                    <span className="text-[10px] text-muted-foreground whitespace-nowrap bg-secondary/80 px-2 py-1 rounded-full font-medium">
                        {post.createdAt ? formatDistanceToNow(post.createdAt.toDate(), { addSuffix: true }) : "Just now"}
                    </span>
                </div>
                <CardDescription className="line-clamp-2 text-sm mt-3 text-foreground/70 leading-relaxed">
                    {post.description}
                </CardDescription>
            </CardContent>
            <CardFooter className="p-5 pt-0">
                <Button asChild className="w-full bg-gradient-to-r from-blue-600 to-violet-600 hover:opacity-90 border-0 shadow-md group-hover:shadow-lg transition-all rounded-lg font-semibold h-10">
                    <Link href={`/item/${post.id}`}>
                        View Details <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                    </Link>
                </Button>
            </CardFooter>
        </Card>
    );
}
