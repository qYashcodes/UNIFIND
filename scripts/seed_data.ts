import { initializeApp } from "firebase/app";
import { getAuth, createUserWithEmailAndPassword } from "firebase/auth";
import { getFirestore, collection, addDoc, doc, deleteDoc, getDocs, Timestamp } from "firebase/firestore";
import { faker } from "@faker-js/faker/locale/en_IN"; // Use Indian Locale
import dotenv from "dotenv";
import path from "path";

// Load environment variables
dotenv.config({ path: path.resolve(process.cwd(), ".env.local") });

const firebaseConfig = {
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// Verified Direct Unsplash URLs (High Quality)
const CATEGORY_IMAGE_URLS: Record<string, string[]> = {
    electronics: [
        "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=800&q=80", // Laptop
        "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=800&q=80", // Phone
        "https://images.unsplash.com/photo-1550009158-9ebf69173e03?auto=format&fit=crop&w=800&q=80", // Gadgets
        "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80", // Headphones
    ],
    books: [
        "https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=800&q=80", // Book stack
        "https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=800&q=80", // Open book
    ],
    accessories: [
        "https://images.unsplash.com/photo-1577401239170-897942555fb3?auto=format&fit=crop&w=800&q=80", // Watch
        "https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=800&q=80", // Sunglasses
    ],
    clothing: [
        "https://images.unsplash.com/photo-1551028919-ac6635f0e5b9?auto=format&fit=crop&w=800&q=80", // Jacket
        "https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&w=800&q=80", // T-shirt
    ],
    ids: [
        "https://images.unsplash.com/photo-1621600411688-4be93cd68504?auto=format&fit=crop&w=800&q=80", // Wallet/ID vibe
    ],
    keys: [
        "https://plus.unsplash.com/premium_photo-1681487704787-1d79d9f7ed0f?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D", // Keys
    ],
    bags: [
        "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80", // Backpack
        "https://images.unsplash.com/photo-1547949003-9792a18a2601?auto=format&fit=crop&w=800&q=80", // Bag
    ],
    wallets: [
        "https://images.unsplash.com/photo-1627123424574-18bd75f2b964?auto=format&fit=crop&w=800&q=80", // Wallet
    ],
    other: [
        "https://images.unsplash.com/photo-1513530534585-c7b1394c6d51?auto=format&fit=crop&w=800&q=80", // Misc
        "https://images.unsplash.com/photo-1595079676339-1534801fafde?auto=format&fit=crop&w=800&q=80" // Water bottle vibe
    ]
};

const INDIAN_LOCATIONS = [
    "Main Canteen", "Library Block A", "Library Block B", "Girls Hostel", "Boys Hostel",
    "Sports Ground", "Basketball Court", "Admin Block", "Auditorium", "Chemistry Lab",
    "Computer Lab 3", "Parking Area", "Nescafe Kiosk", "Main Gate"
];

const ITEM_TITLES: Record<string, string[]> = {
    electronics: ["OnePlus Earbuds", "Boat Headphones", "Scientific Calculator", "Dell Laptop Charger", "Samsung Phone"],
    books: ["Engineering Mathematics Book", "Physics Lab Manual", "DAA Notes Register", "Library Book (Java)", "Assignment File"],
    accessories: ["Fastrack Watch", "Rayban Sunglasses", "Silver Ring", "Data Cable", "Pen Drive"],
    clothing: ["Blue Hoodie", "Lab Coat", "Denim Jacket", "Black Scarf", "College Cap"],
    ids: ["Student ID Card", "Metro Card", "Driving License", "Debit Card", "Library Card"],
    keys: ["Hostel Room Key", "Bike Keys (Honda)", "Car Keys", "Locker Key"],
    bags: ["American Tourister Bag", "Black Laptop Bag", "Gym Bag", "Tote Bag"],
    wallets: ["Brown Leather Wallet", "Black Wallet", "Card Holder"],
    other: ["Milton Water Bottle", "Umbrella", "Lunch Box", "Blue Reynolds Pen"]
};

// --- Cleanup Utility ---
async function deleteCollection(collectionName: string) {
    console.log(`Deleting collection: ${collectionName}...`);
    const ref = collection(db, collectionName);
    const snapshot = await getDocs(ref);
    const deletePromises = snapshot.docs.map(doc => deleteDoc(doc.ref));
    await Promise.all(deletePromises);
    console.log(`Deleted ${snapshot.size} documents from ${collectionName}`);
}

const USERS: any[] = [];
let POSTS: any[] = [];

async function createUsers() {
    console.log("👤 Creating 10 Indian Users...");
    for (let i = 0; i < 10; i++) {
        const firstName = faker.person.firstName();
        const lastName = faker.person.lastName();
        // Indian context email
        const email = `${firstName.toLowerCase()}.${lastName.toLowerCase()}@bpitindia.edu.in`;
        const password = "Password@123";

        try {
            const cred = await createUserWithEmailAndPassword(auth, email, password);
            USERS.push({ uid: cred.user.uid, email, name: `${firstName} ${lastName}` });
        } catch (e: any) {
            if (e.code === 'auth/email-already-in-use') {
                // Skip if exists
            }
        }
    }
    // Add Admin
    try {
        const adminEmail = "admin@bpitindia.edu.in";
        const cred = await createUserWithEmailAndPassword(auth, adminEmail, "Password@123");
        USERS.push({ uid: cred.user.uid, email: adminEmail, name: "Admin User" });
    } catch (e) { }
}

async function createPosts() {
    console.log("📝 Creating 30 Indian Context Posts...");

    for (let i = 0; i < 30; i++) {
        const isLost = Math.random() > 0.4;
        const category = faker.helpers.objectKey(CATEGORY_IMAGE_URLS);
        const location = faker.helpers.arrayElement(INDIAN_LOCATIONS);
        const author = faker.helpers.arrayElement(USERS);

        const imageUrl = faker.helpers.arrayElement(CATEGORY_IMAGE_URLS[category as string]);
        const simpleTitle = faker.helpers.arrayElement(ITEM_TITLES[category as string] || ["Item"]);

        const postData = {
            title: `${isLost ? 'Lost' : 'Found'}: ${simpleTitle}`,
            description: `${isLost ? 'I lost my' : 'I found a'} ${simpleTitle} near ${location}. Please help me return it.`,
            type: isLost ? 'lost' : 'found',
            category,
            location: location.toLowerCase().replace(/\s/g, "_"), // slugify for compatibility
            images: [imageUrl],
            authorId: author.uid,
            authorEmail: author.email,
            status: 'open',
            createdAt: Timestamp.fromMillis(faker.date.recent({ days: 15 }).getTime()),
        };

        const docRef = await addDoc(collection(db, "posts"), postData);
        POSTS.push({ id: docRef.id, ...postData });
    }
}

async function createInteractions() {
    console.log("💬 Creating Indian Interactions...");
    // Just a few comments/claims
    for (const post of POSTS) {
        if (Math.random() > 0.8) {
            const commenter = faker.helpers.arrayElement(USERS);
            await addDoc(collection(db, "posts", post.id, "comments"), {
                text: faker.helpers.arrayElement([
                    "Is this still available?",
                    "I think I saw something like this at the reception.",
                    "Check with the guard.",
                    "Can you share more details?"
                ]),
                authorId: commenter.uid,
                authorEmail: commenter.email,
                authorName: commenter.name,
                createdAt: Timestamp.now()
            });
        }
    }
}

async function main() {
    console.log("⚠️ STARTING FULL DATA WIPE & SEED (INDIAN CONTEXT) ⚠️");
    // 1. Wipe Old Data
    await deleteCollection("posts");
    await deleteCollection("claims");
    // Note: Deleting users from Auth is hard via client SDK script without Admin SDK, 
    // so we just add new ones or reuse. But we wipe Firestore content.

    // 2. Create New
    await createUsers();
    await createPosts();
    await createInteractions();

    console.log("🇮🇳 Indian Context Seed Complete!");
    process.exit(0);
}

main();
