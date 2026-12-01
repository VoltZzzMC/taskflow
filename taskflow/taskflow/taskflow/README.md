# TaskFlow – Task Management (Final)

React + TypeScript + Vite, Firebase Auth and Cloud Firestore, deployed on Vercel.

## Setup
1. `npm install`
2. Copy `.env.example` to `.env.local` and fill in your Firebase web app config.
3. In Firebase Console: enable Email/Password sign-in and create a Firestore database.
4. Paste `firestore.rules` into Firestore → Rules and publish.
5. `npm run dev`

## Deploy
Import the repo in Vercel, add the `VITE_FIREBASE_*` environment variables, and add the Vercel domain
to Firebase Authentication → Settings → Authorized domains.
