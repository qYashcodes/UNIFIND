import { db } from "./config";
import {
    collection,
    addDoc,
    query,
    where,
    orderBy,
    limit,
    onSnapshot,
    updateDoc,
    doc,
    serverTimestamp,
    Timestamp
} from "firebase/firestore";

export interface AppNotification {
    id: string;
    userId: string; // The recipient
    type: "claim_received" | "claim_approved" | "claim_rejected" | "info";
    title: string;
    message: string;
    link?: string;
    read: boolean;
    createdAt: Timestamp;
}

const NOTIFICATIONS_COLLECTION = "notifications";

export async function createNotification(
    userId: string,
    type: AppNotification["type"],
    title: string,
    message: string,
    link?: string
) {
    try {
        await addDoc(collection(db, NOTIFICATIONS_COLLECTION), {
            userId,
            type,
            title,
            message,
            link,
            read: false,
            createdAt: serverTimestamp(),
        });
    } catch (error) {
        console.error("Error creating notification:", error);
        // Don't throw, just log. Notifications shouldn't break the main flow.
    }
}

export async function markNotificationAsRead(notificationId: string) {
    try {
        const ref = doc(db, NOTIFICATIONS_COLLECTION, notificationId);
        await updateDoc(ref, { read: true });
    } catch (error) {
        console.error("Error marking notification read:", error);
    }
}

// Real-time listener for user's notifications
export function subscribeToNotifications(userId: string, callback: (notifications: AppNotification[]) => void) {
    const q = query(
        collection(db, NOTIFICATIONS_COLLECTION),
        where("userId", "==", userId),
        orderBy("createdAt", "desc"),
        limit(20)
    );

    return onSnapshot(q, (snapshot) => {
        const notifications = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        })) as AppNotification[];
        callback(notifications);
    });
}
