"use client";

import { useEffect, useState, useRef } from "react";
import { useAuth } from "@/lib/context/AuthContext";
import { Comment, addComment, subscribeToComments } from "@/lib/firebase/comments";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { formatDistanceToNow } from "date-fns";
import { Loader2, Send } from "lucide-react";
import { toast } from "sonner";

interface CommentSectionProps {
    postId: string;
}

export function CommentSection({ postId }: CommentSectionProps) {
    const { user } = useAuth();
    const [comments, setComments] = useState<Comment[]>([]);
    const [newComment, setNewComment] = useState("");
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const unsubscribe = subscribeToComments(postId, (data) => {
            setComments(data);
            setLoading(false);
        });
        return () => unsubscribe();
    }, [postId]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [comments]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newComment.trim() || !user) return;

        try {
            setSubmitting(true);
            await addComment(postId, newComment, user);
            setNewComment("");
        } catch (error) {
            toast.error("Failed to post comment");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="space-y-6">
            <h3 className="text-lg font-semibold">Comments ({comments.length})</h3>

            {/* Comments List */}
            <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                {loading ? (
                    <div className="flex justify-center py-4"><Loader2 className="animate-spin h-5 w-5 text-muted-foreground" /></div>
                ) : comments.length === 0 ? (
                    <p className="text-sm text-muted-foreground italic">No comments yet. Be the first to help!</p>
                ) : (
                    comments.map((comment) => (
                        <div key={comment.id} className="flex gap-3 items-start">
                            <Avatar className="h-8 w-8 mt-1">
                                <AvatarFallback className="bg-primary/10 text-primary text-xs">
                                    {comment.authorEmail?.charAt(0).toUpperCase()}
                                </AvatarFallback>
                            </Avatar>
                            <div className="flex-1 bg-muted/50 rounded-lg p-3">
                                <div className="flex justify-between items-center mb-1">
                                    <span className="text-sm font-semibold">{comment.authorName || comment.authorEmail}</span>
                                    <span className="text-[10px] text-muted-foreground">
                                        {comment.createdAt ? formatDistanceToNow(comment.createdAt.toDate(), { addSuffix: true }) : "Just now"}
                                    </span>
                                </div>
                                <p className="text-sm text-foreground/90">{comment.text}</p>
                            </div>
                        </div>
                    ))
                )}
                <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            {user ? (
                <form onSubmit={handleSubmit} className="flex gap-3">
                    <Textarea
                        value={newComment}
                        onChange={(e) => setNewComment(e.target.value)}
                        placeholder="Ask about this item..."
                        className="min-h-[50px] resize-none"
                    />
                    <Button type="submit" size="icon" disabled={submitting || !newComment.trim()}>
                        {submitting ? <Loader2 className="animate-spin h-4 w-4" /> : <Send className="h-4 w-4" />}
                    </Button>
                </form>
            ) : (
                <div className="p-4 bg-muted/30 rounded-lg text-center text-sm">
                    Please <span className="font-semibold underline">Login</span> to comment.
                </div>
            )}
        </div>
    );
}
