"use client";

import { useEffect, useState } from "react";
import { db } from "@/lib/firebase/config";
import { collection, getDocs, orderBy, query } from "firebase/firestore";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Loader2 } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { Claim } from "@/lib/firebase/claims";

export default function AdminClaimsPage() {
    const [claims, setClaims] = useState<Claim[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchClaims();
    }, []);

    async function fetchClaims() {
        try {
            const q = query(collection(db, "claims"), orderBy("createdAt", "desc"));
            const snapshot = await getDocs(q);
            const data = snapshot.docs.map((d) => ({ id: d.id, ...d.data() })) as Claim[];
            setClaims(data);
        } catch (error) {
            console.error("Error fetching claims:", error);
        } finally {
            setLoading(false);
        }
    }

    if (loading) {
        return <div className="flex h-96 items-center justify-center"><Loader2 className="animate-spin" /></div>;
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h1 className="text-3xl font-bold tracking-tight">Manage Claims</h1>
            </div>

            <div className="rounded-md border">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Item</TableHead>
                            <TableHead>Claimant</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Submitted</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {claims.map((claim) => (
                            <TableRow key={claim.id}>
                                <TableCell className="font-medium">{claim.postTitle}</TableCell>
                                <TableCell>{claim.claimantEmail}</TableCell>
                                <TableCell>
                                    <Badge
                                        variant={
                                            claim.status === "approved" ? "default" :
                                                claim.status === "rejected" ? "destructive" : "secondary"
                                        }
                                        className={
                                            claim.status === "approved" ? "bg-green-600" : ""
                                        }
                                    >
                                        {claim.status}
                                    </Badge>
                                </TableCell>
                                <TableCell>
                                    {claim.createdAt
                                        ? formatDistanceToNow(claim.createdAt.toDate(), { addSuffix: true })
                                        : "Unknown"}
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>
        </div>
    );
}
