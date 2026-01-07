import { initializeApp } from "firebase/app";
import { getAuth, createUserWithEmailAndPassword } from "firebase/auth";
import dotenv from "dotenv";
import path from "path";

// Load environment variables from .env.local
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

const DUMMY_USERS = [
    { email: "student1@bpitindia.edu.in", password: "Password@123" },
    { email: "student2@bpitindia.edu.in", password: "Password@123" },
    { email: "finder@bpitindia.edu.in", password: "Password@123" },
    { email: "admin@bpitindia.edu.in", password: "Password@123" },
];

async function seedUsers() {
    console.log("🌱 Starting user seeding...");

    for (const user of DUMMY_USERS) {
        try {
            await createUserWithEmailAndPassword(auth, user.email, user.password);
            console.log(`✅ Created user: ${user.email}`);
        } catch (error: any) {
            if (error.code === 'auth/email-already-in-use') {
                console.log(`⚠️ User already exists: ${user.email}`);
            } else {
                console.error(`❌ Failed to create ${user.email}:`, error.message);
            }
        }
    }

    console.log("✨ Seeding complete!");
    process.exit(0);
}

seedUsers();
