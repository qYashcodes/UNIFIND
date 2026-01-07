import { initializeApp } from "firebase/app";
import { getAuth, signInWithEmailAndPassword, createUserWithEmailAndPassword, User } from "firebase/auth";
import dotenv from "dotenv";
import path from "path";

// 1. Load Env Vars
dotenv.config({ path: path.resolve(process.cwd(), ".env.local") });

// 2. Local Config (Same as Seed)
const firebaseConfig = {
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

// 3. Initialize Local App for Auth
const app = initializeApp(firebaseConfig, "VerifyScriptApp"); // Named app to avoid conflict?
const auth = getAuth(app);

// Helper to get actors
async function getOrCreateUser(email: string, pass: string): Promise<User> {
    try {
        const cred = await signInWithEmailAndPassword(auth, email, pass);
        return cred.user;
    } catch (e: any) {
        // Handle User Not Found by creating
        if (e.code === 'auth/user-not-found' || e.code === 'auth/invalid-credential' || e.code === 'auth/wrong-password') {
            console.log(`Creating user ${email}...`);
            try {
                const cred = await createUserWithEmailAndPassword(auth, email, pass);
                return cred.user;
            } catch (createErr: any) {
                if (createErr.code === 'auth/email-already-in-use') {
                    // Retry sign in
                    const cred = await signInWithEmailAndPassword(auth, email, pass);
                    return cred.user;
                }
                throw createErr;
            }
        }
        throw e;
    }
}

async function main() {
    console.log("🧪 STARTING LOGIC VERIFICATION SUITE 🧪");

    // 4. Dynamic Import of Lib Functions (which will init their own 'default' app for DB)
    //    We do this AFTER env vars are loaded.
    const { createPost } = await import("@/lib/firebase/posts");
    const { submitClaim, submitFoundReport, getIncomingClaims, getMyClaims } = await import("@/lib/firebase/claims");

    try {
        // 1. Setup Actors
        // Use a random suffix to ensure clean state if testing repeatedly? 
        // No, let's use fixed emails to verify persistence, but maybe clean up?
        // We logic check the flows, duplicates are fine for now.
        const userA = await getOrCreateUser("tester.logical.a@bpitindia.edu.in", "LogicPass123!");
        const userB = await getOrCreateUser("tester.logical.b@bpitindia.edu.in", "LogicPass123!");
        console.log(`✅ Actors Ready: A (${userA.email}) & B (${userB.email})`);

        // 2. Scenario 1: User A Reports LOST Item -> User B REPORTS FOUND
        console.log("\n--- Scenario 1: Lost & Found Flow ---");

        const timestamp = Date.now();
        const lostPostId = await createPost({
            title: `Lost Wallet ${timestamp}`,
            description: "Black leather wallet",
            type: "lost",
            category: "wallets",
            location: "canteen",
            images: undefined
        }, userA);
        console.log(`Step 1: User A posted Lost Item (ID: ${lostPostId})`);

        await submitFoundReport(
            lostPostId,
            `Lost Wallet ${timestamp}`,
            "I found a wallet",
            userB,
            userA.uid
        );
        console.log(`Step 2: User B submitted 'Found Report'`);

        // Verification
        // Give DB a microsecond? Firestore is usually fast but local might be instant.
        const claimsForA = await getIncomingClaims(userA.uid);
        const foundReport = claimsForA.find(c => c.postId === lostPostId);

        if (foundReport && foundReport.type === 'found_report') {
            console.log("✅ SUCCESS: User A received the Found Report.");
        } else {
            console.error("❌ FAILURE: Found Report not found.");
            // console.log("Incoming Claims:", claimsForA);
            process.exit(1);
        }


        // 3. Scenario 2: User B Reports FOUND Item -> User A CLAIMS it
        console.log("\n--- Scenario 2: Found & Claim Flow ---");

        const foundPostId = await createPost({
            title: `Found Keys ${timestamp}`,
            description: "Some keys",
            type: "found",
            category: "keys",
            location: "library",
            images: ["http://example.com/img.jpg"] as any
        }, userB);
        console.log(`Step 1: User B posted Found Item (ID: ${foundPostId})`);

        await submitClaim(
            foundPostId,
            `Found Keys ${timestamp}`,
            { proofDescription: "My keys" },
            userA,
            userB.uid
        );
        console.log(`Step 2: User A submitted 'Claim'`);

        // Verification
        const myClaimsA = await getMyClaims(userA.uid);
        const myClaim = myClaimsA.find(c => c.postId === foundPostId);

        if (myClaim && myClaim.type === 'claim') {
            console.log("✅ SUCCESS: User A sees the pending claim.");
        } else {
            console.error("❌ FAILURE: Claim missing for User A.");
            process.exit(1);
        }

        const claimsForB = await getIncomingClaims(userB.uid);
        const incomingClaim = claimsForB.find(c => c.postId === foundPostId);

        if (incomingClaim && incomingClaim.claimantId === userA.uid) {
            console.log("✅ SUCCESS: User B sees the incoming claim.");
        } else {
            console.error("❌ FAILURE: Claim not received by User B.");
            process.exit(1);
        }

        console.log("\n🎉 ALL LOGIC TESTS PASSED SUCCESSFULLY! 🎉");
        process.exit(0);

    } catch (error) {
        console.error("❌ TEST SUITE FAILED:", error);
        process.exit(1);
    }
}

main();
