import { db } from "./config";
import {
    collection,
    addDoc,
    getDocs,
    query,
    where,
    serverTimestamp,
    doc,
    updateDoc,
    Timestamp,
    orderBy
} from "firebase/firestore";
import { ClaimFormData } from "@/lib/validation/claim";
import { User } from "firebase/auth";
import { createNotification } from "@/lib/firebase/notifications";

export interface Claim {
    id: string;
    postId: string;
    postTitle: string;
    claimantId: string;
    claimantEmail: string;
    postAuthorId?: string;
    proofDescription: string;
    status: "pending" | "approved" | "rejected";
    createdAt: Timestamp;
    type?: "claim" | "found_report"; // Distinguish between claiming a found item VS reporting a lost item as found
}

const CLAIMS_COLLECTION = "claims";

export async function submitClaim(postId: string, postTitle: string, data: ClaimFormData, user: User, postAuthorId: string) {
    try {
        await addDoc(collection(db, CLAIMS_COLLECTION), {
            ...data,
            postId,
            postTitle,
            claimantId: user.uid,
            claimantEmail: user.email,
            postAuthorId,
            status: "pending",
            type: "claim",
            createdAt: serverTimestamp(),
        });

        // Notify Post Author (Finder of the item)
        await createNotification(
            postAuthorId,
            "claim_received",
            "New Claim Received",
            `${user.email} claimed your item: ${postTitle}`,
            `/claims`
        );
    } catch (error) {
        console.error("Error submitting claim:", error);
        throw new Error("Failed to submit claim");
    }
}

export async function submitFoundReport(postId: string, postTitle: string, message: string, user: User, postAuthorId: string) {
    try {
        await addDoc(collection(db, CLAIMS_COLLECTION), {
            postId,
            postTitle,
            claimantId: user.uid, // "Claimant" here is essentially the "Finder" reporting it
            claimantEmail: user.email,
            postAuthorId, // "Post Author" is the "Owner" of the lost item
            proofDescription: message, // Storing message in proofDescription for schema simplicity
            status: "pending",
            type: "found_report",
            createdAt: serverTimestamp(),
        });

        // Notify Post Author (Owner of the lost item)
        await createNotification(
            postAuthorId,
            "claim_received", // Reusing type or could add "found_report"
            "Item Found!",
            `Good news! ${user.email} posted a 'Found' report for your: ${postTitle}`,
            `/claims` // They can view this in their Incoming Claims tab (needs logic update/verification)
        );
    } catch (error) {
        console.error("Error submitting found report:", error);
        throw new Error("Failed to submit found report");
    }
}

// Get claims made BY the current user
export async function getMyClaims(userId: string) {
    try {
        const q = query(
            collection(db, CLAIMS_COLLECTION),
            where("claimantId", "==", userId)
            // Removed orderBy to avoid missing index error. Sort in client.
        );
        const snapshot = await getDocs(q);
        const claims = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Claim[];

        // Client-side sort
        return claims.sort((a, b) => b.createdAt.toMillis() - a.createdAt.toMillis());
    } catch (error) {
        console.error("Error fetching my claims:", error);
        throw new Error("Failed to fetch my claims");
    }
}

export async function getIncomingClaims(postAuthorId: string) {
    try {
        const q = query(
            collection(db, CLAIMS_COLLECTION),
            where("postAuthorId", "==", postAuthorId)
            // Removed orderBy to avoid missing index error. Sort in client.
        );
        const snapshot = await getDocs(q);
        const claims = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Claim[];

        // Client-side sort: Pending first, then date
        return claims.sort((a, b) => {
            if (a.status === 'pending' && b.status !== 'pending') return -1;
            if (a.status !== 'pending' && b.status === 'pending') return 1;
            return b.createdAt.toMillis() - a.createdAt.toMillis();
        });
    } catch (error) {
        console.error("Error fetching incoming claims:", error);
        return [];
    }
}

export async function updateClaimStatus(claimId: string, status: "approved" | "rejected", claimantId?: string, postTitle?: string) {
    try {
        const claimRef = doc(db, CLAIMS_COLLECTION, claimId);
        await updateDoc(claimRef, { status });

        // Notify Claimant if info is provided
        if (claimantId && postTitle) {
            await createNotification(
                claimantId,
                status === "approved" ? "claim_approved" : "claim_rejected",
                `Claim ${status === "approved" ? "Approved" : "Rejected"}`,
                `Your claim for "${postTitle}" was ${status}.`,
                `/claims`
            );
        }
    } catch (error) {
        console.error("Error updating claim:", error);
        throw new Error("Failed to update claim");
    }
}
