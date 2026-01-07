"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/lib/context/AuthContext";
import { getMyClaims, getIncomingClaims, Claim } from "@/lib/firebase/claims";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Loader2, ExternalLink } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import { formatDistanceToNow } from "date-fns";

export default function ClaimsPage() {
    const { user, loading: authLoading } = useAuth();
    const [myClaims, setMyClaims] = useState<Claim[]>([]);
    const [incomingClaims, setIncomingClaims] = useState<Claim[]>([]);
    const [claimsLoading, setClaimsLoading] = useState(true);

    useEffect(() => {
        async function fetchClaims() {
            if (authLoading) return; // Wait for auth to initialize
            if (!user) {
                // If auth is done but no user, middleware should have redirected, 
                // but client-side logic should just stop.
                setClaimsLoading(false);
                return;
            }
            try {
                setClaimsLoading(true);
                const [my, incoming] = await Promise.all([
                    getMyClaims(user.uid),
                    getIncomingClaims(user.uid)
                ]);
                setMyClaims(my);
                setIncomingClaims(incoming);
            } catch (error) {
                console.error(error);
                toast.error("Failed to load claims.");
            } finally {
                setClaimsLoading(false);
            }
        }
        fetchClaims();
    }, [user, authLoading]);

    if (authLoading || claimsLoading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <Loader2 className="animate-spin size-8 text-primary" />
            </div>
        );
    } // Removed early return for !user as middleware handles it.

    return (
        <div className="container max-w-4xl py-10 mx-auto">
            <h1 className="mb-2 text-3xl font-bold">Claims Dashboard</h1>
            <p className="mb-8 text-muted-foreground">Manage your claims and verifications.</p>

            <Tabs defaultValue="my-claims">
                <TabsList className="mb-4">
                    <TabsTrigger value="my-claims">My Claims</TabsTrigger>
                    <TabsTrigger value="incoming">Claims on My Items</TabsTrigger>
                </TabsList>

                <TabsContent value="my-claims" className="space-y-4">
                    {myClaims.length === 0 ? (
                        <div className="p-8 text-center border-2 border-dashed rounded-lg bg-muted/50">
                            <p className="text-muted-foreground">You haven't claimed any items yet.</p>
                            <Button asChild variant="link" className="mt-2">
                                <Link href="/feed">Browse Found Items</Link>
                            </Button>
                        </div>
                    ) : (
                        myClaims.map((claim) => (
                            <Card key={claim.id}>
                                <CardHeader className="pb-2">
                                    <div className="flex items-start justify-between">
                                        <div>
                                            <CardTitle className="text-lg">
                                                Claim on: <Link href={`/item/${claim.postId}`} className="text-primary hover:underline">{claim.postTitle}</Link>
                                            </CardTitle>
                                            <CardDescription>
                                                Submitted {claim.createdAt ? formatDistanceToNow(claim.createdAt.toDate(), { addSuffix: true }) : "Just now"}
                                            </CardDescription>
                                        </div>
                                        <Badge variant={
                                            claim.status === "approved" ? "default" :
                                                claim.status === "rejected" ? "destructive" : "secondary"
                                        }>
                                            {claim.status}
                                        </Badge>
                                    </div>
                                </CardHeader>
                                <CardContent>
                                    <div className="p-3 text-sm rounded-md bg-muted">
                                        <p className="font-semibold text-xs uppercase text-muted-foreground mb-1">Your Proof:</p>
                                        {claim.proofDescription}
                                    </div>
                                </CardContent>
                            </Card>
                        ))
                    )}
                </TabsContent>

                <TabsContent value="incoming" className="space-y-4">
                    {incomingClaims.length === 0 ? (
                        <div className="p-8 text-center border-2 border-dashed rounded-lg bg-muted/50">
                            <p className="text-muted-foreground">No updates on your items yet.</p>
                            <Button asChild variant="link" className="mt-2">
                                <Link href="/post/new">Post an Item</Link>
                            </Button>
                        </div>
                    ) : (
                        incomingClaims.map((claim) => (
                            <Card key={claim.id} className="border-l-4 border-l-blue-500">
                                <CardHeader className="pb-2">
                                    <div className="flex items-start justify-between">
                                        <div>
                                            <CardTitle className="text-lg">
                                                By: <span className="text-muted-foreground">{claim.claimantEmail}</span>
                                            </CardTitle>
                                            <CardDescription>
                                                Item: <Link href={`/item/${claim.postId}`} className="font-semibold text-primary hover:underline">{claim.postTitle}</Link>
                                                <span className="block text-xs mt-1">
                                                    {claim.createdAt ? formatDistanceToNow(claim.createdAt.toDate(), { addSuffix: true }) : "Just now"}
                                                </span>
                                            </CardDescription>
                                        </div>
                                        <Badge variant={
                                            claim.status === "approved" ? "default" :
                                                claim.status === "rejected" ? "destructive" : "outline"
                                        }>
                                            {claim.status}
                                        </Badge>
                                    </div>
                                </CardHeader>
                                <CardContent>
                                    <div className="p-3 text-sm rounded-md bg-muted">
                                        <p className="font-semibold text-xs uppercase text-muted-foreground mb-1">Their Message/Proof:</p>
                                        {claim.proofDescription}
                                    </div>
                                    {claim.status === "pending" && (
                                        <div className="flex gap-2 mt-4">
                                            <Button size="sm" className="w-full bg-green-600 hover:bg-green-700" onClick={() => toast.info("Approval logic linked to backend in future step")}>
                                                Approve
                                            </Button>
                                            <Button size="sm" variant="destructive" className="w-full" onClick={() => toast.info("Rejection logic linked to backend in future step")}>
                                                Reject
                                            </Button>
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                        ))
                    )}
                </TabsContent>
            </Tabs>
        </div>
    );
}
