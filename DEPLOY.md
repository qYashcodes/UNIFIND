# Deployment Guide (Vercel)

This application is built with **Next.js 15+** and **Firebase**. It is optimized for deployment on [Vercel](https://vercel.com).

## 1. Prerequisites

- A Vercel Account.
- Your Firebase Project Configuration (API Key, etc.).

## 2. Environment Variables (CRITICAL)

You **MUST** add the following Environment Variables to your Vercel Project Settings during deployment. You can find these values in your local `.env.local` file or Firebase Console (`Project Settings > General > Your Apps`).

| Variable Name | Description |
| :--- | :--- |
| `NEXT_PUBLIC_FIREBASE_API_KEY` | Firebase API Key |
| `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | Firebase Auth Domain |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | Project ID |
| `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET` | Storage Bucket URL |
| `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID` | Sender ID |
| `NEXT_PUBLIC_FIREBASE_APP_ID` | App ID |

## 3. How to Deploy

### Option A: Using Vercel CLI (Recommended for Manual Deploy)

Run the following command in your terminal:

```bash
npx vercel
```

1.  Log in if prompted.
2.  Set up and link the project (Yes to all defaults usually).
3.  **IMPORTANT**: When asked `Want to modify these settings? [y/N]`, answer **N** (No) if you have already set Env Vars in the Vercel Dashboard, OR answer **Y** (Yes) to paste them now if you haven't.

### Option B: Using Git Integration (GitHub/GitLab)

1.  Push this code to a repository.
2.  Import the repository in Vercel.
3.  In the "Configure Project" screen, expand **Environment Variables**.
4.  Copy-paste the variables from Step 2.
5.  Click **Deploy**.

## 4. Verification

After deployment:
1.  Visit the deployment URL.
2.  Try `Login` -> `Student Login` (using seed data like `tester.a@bpitindia.edu.in`).
3.  Report a test item to verify database connection.
