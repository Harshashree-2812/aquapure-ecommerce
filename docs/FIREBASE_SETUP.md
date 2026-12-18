# Firebase Spark Plan Setup Guide

AquaPure is designed to work completely on the **Firebase Spark (Free) Plan** without requiring Cloud Functions billing.

## 1. Create Firebase Project
1. Open [Firebase Console](https://console.firebase.google.com/) and create a project named `aquapure-ecommerce`.
2. Go to **Build -> Authentication -> Sign-in method** and enable **Email/Password**.
3. Go to **Build -> Firestore Database -> Create database** (start in production mode, choose `asia-south1` / Mumbai).
4. Go to **Project Settings -> Your Apps -> Add Web App** and copy the `firebaseConfig` values into:
   - `admin/.env` (`VITE_FIREBASE_*`)
   - `mobile/.env` (`EXPO_PUBLIC_FIREBASE_*`)

## 2. Deploy Firestore Security Rules & Indexes
In Firebase Console -> **Firestore Database -> Rules**, paste the contents of `firebase/firestore.rules` and click **Publish**.

Or with Firebase CLI:
```bash
npm install -g firebase-tools
firebase login
firebase init firestore   # select existing project, point to firebase/firestore.rules & firebase/firestore.indexes.json
firebase deploy --only firestore
```

## 3. Create Your First Admin User
For security, `firestore.rules` blocks users from setting `role: "admin"` from the client app.
1. In **Authentication -> Users**, click **Add user** (e.g., `admin@aquapure.in`). Copy its **User UID**.
2. In **Firestore Database**, create collection `users` -> document ID = `<that UID>`:
   ```json
   {
     "uid": "<that UID>",
     "name": "AquaPure Admin",
     "email": "admin@aquapure.in",
     "phone": "+91 98000 00000",
     "role": "admin",
     "createdAt": "2026-12-17T10:00:00.000Z"
   }
   ```
3. Now log into the Admin Web Dashboard with `admin@aquapure.in`, open **Products & Inventory**, and click **Seed 56 Products**.

## 4. Optional: Host Product Images on Cloudinary
All 56 product PNGs are already generated in `admin/public/products/` and bundled in `mobile/assets/products/`. To host them on Cloudinary CDN:
1. Create a free Cloudinary account and an **unsigned upload preset**.
2. Run:
   ```bash
   CLOUDINARY_CLOUD_NAME=your_cloud CLOUDINARY_UPLOAD_PRESET=your_preset node scripts/upload-to-cloudinary.mjs
   ```
3. Re-click **Seed 56 Products** in the Admin Dashboard to sync the Cloudinary URLs into Firestore.
