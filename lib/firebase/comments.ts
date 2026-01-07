import { db } from "./config";
import {
    collection,
    addDoc,
    query,
    orderBy,
    onSnapshot,
    serverTimestamp,
    Timestamp
} from "firebase/firestore";

export interface Comment {
    id: string;
    text: string;
    authorId: string;
    authorEmail: string;
    authorName?: string; // Optional if we add profiles later
    createdAt: Timestamp;
}

export async function addComment(postId: string, text: string, user: { uid: string, email: string | null }) {
    try {
        const commentsRef = collection(db, "posts", postId, "comments");
        await addDoc(commentsRef, {
            text,
            authorId: user.uid,
            authorEmail: user.email,
            authorName: user.email?.split('@')[0] || "User", // Fallback name
            createdAt: serverTimestamp(),
        });
    } catch (error) {
        console.error("Error adding comment:", error);
        throw new Error("Failed to add comment");
    }
}

export function subscribeToComments(postId: string, callback: (comments: Comment[]) => void) {
    const q = query(
        collection(db, "posts", postId, "comments"),
        orderBy("createdAt", "asc") // Oldest first
    );

    return onSnapshot(q, (snapshot) => {
        const comments = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        })) as Comment[];
        callback(comments);
    });
}
