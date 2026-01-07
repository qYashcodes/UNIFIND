import { db } from "./config";
import {
    collection,
    addDoc,
    getDocs,
    getDoc,
    doc,
    query,
    where,
    orderBy,
    limit,
    serverTimestamp,
    DocumentData,
    Timestamp
} from "firebase/firestore";
import { PostFormData } from "@/lib/validation/post";
import { User } from "firebase/auth";

export interface Post extends Omit<PostFormData, "images"> {
    id: string;
    authorId: string;
    authorEmail: string;
    status: "open" | "resolved" | "archived";
    createdAt: Timestamp;
    images: string[];
}

const POSTS_COLLECTION = "posts";

export async function createPost(data: PostFormData, user: User) {
    try {
        const docRef = await addDoc(collection(db, POSTS_COLLECTION), {
            ...data,
            images: data.images || [], // Firestore errors on 'undefined'
            authorId: user.uid,
            authorEmail: user.email,
            status: "open",
            createdAt: serverTimestamp(),
        });
        return docRef.id;
    } catch (error) {
        console.error("Error creating post:", error);
        throw new Error("Failed to create post");
    }
}

export async function getPosts(filter?: "lost" | "found" | "all") {
    try {
        let q;
        const postsRef = collection(db, POSTS_COLLECTION);

        // Note: Complex queries require composite indexes in Firestore
        // Simplifying to client-side filtering/sorting for MVP robustness
        if (filter && filter !== "all") {
            q = query(
                postsRef,
                where("type", "==", filter),
                where("status", "==", "open"),
                limit(50) // Increased limit since we sort client side
            );
        } else {
            q = query(
                postsRef,
                where("status", "==", "open"),
                limit(50)
            );
        }

        const querySnapshot = await getDocs(q);
        const posts = querySnapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        })) as Post[];

        // Client-side sort by createdAt desc
        return posts.sort((a, b) => b.createdAt.toMillis() - a.createdAt.toMillis());
    } catch (error) {
        console.error("Error fetching posts:", error);
        throw new Error("Failed to fetch posts");
    }
}

export async function getPostById(id: string) {
    try {
        const docRef = doc(db, POSTS_COLLECTION, id);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
            return { id: docSnap.id, ...docSnap.data() } as Post;
        } else {
            return null;
        }
    } catch (error) {
        console.error("Error fetching post:", error);
        throw new Error("Failed to fetch post");
    }
}
