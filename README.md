# AquaPure — Water Purifier E-Commerce Platform

Complete full-stack, multi-role Water Purifier E-Commerce Platform built for **Califnco Round 1 Technical Assignment**:

- **Mobile App (`mobile/`)**: React Native + Expo SDK 58 + TypeScript + Expo Router (Customer & Wholesale Dealer roles, 56-product catalog across 8 categories, image zoom, dark mode, animations, OpenStreetMap address picker, Razorpay Test Mode checkout, service booking, push notifications, referral system)
- **Admin Web Dashboard (`admin/`)**: React + Vite + TypeScript + Tailwind CSS + Vercel Serverless Functions (`/api/razorpay-order`, `/api/razorpay-verify`, `/api/send-notification`)
- **Backend (`firebase/`)**: Firebase Auth, Cloud Firestore real-time database, strict Firestore Security Rules & Indexes (Spark plan compatible)
- **AI Daily Instagram Automation (`automation/`)**: n8n workflow (`aquapure-daily-instagram.json`) + Google Sheets source (`products-sheet.csv`) + Gemini caption/hashtags + Hugging Face image generation + Cloudinary upload + Meta Instagram Graph API + Bonus WAHA WhatsApp Status (`aquapure-waha-status.json`)

---

## Project Structure

```
AquaPure/
├── mobile/                 # Expo React Native Mobile App (Customer + Dealer)
├── admin/                  # Vite React Admin Dashboard + Vercel /api functions
├── firebase/               # firestore.rules, firestore.indexes.json, seed/products.json (56 SKUs)
├── automation/             # n8n Instagram & WAHA workflows + Google Sheets CSV
├── scripts/                # Studio PNG generator & Cloudinary bulk uploader
├── docs/                   # Step-by-step setup & screen recording checklists
└── .env.example            # Root environment variables template
```

---

## Quick Start (Local Testing)

### 1. Run Admin Web Dashboard
```bash
cd admin
npm install
cp .env.example .env        # Add Firebase keys (or use built-in Dev Preview mode)
npm run dev
```
Open `http://127.0.0.1:5173`. If `.env` is empty, click **Open Dev Preview** to inspect all 56 products, orders, dealers, customers, and service bookings.

### 2. Run Mobile App (Android / Expo Go / Web)
```bash
cd mobile
npm install
cp .env.example .env        # Add EXPO_PUBLIC_FIREBASE_* keys
npx expo start
```
- Press `w` to preview in browser, or scan the QR code with **Expo Go** on Android.
- On the Login screen, use **Dev Preview** buttons if Firebase `.env` is not configured yet, or sign in with real Firebase accounts once configured.

### 3. Seed 56 Products to Firestore
1. Configure `admin/.env` with your Firebase project keys.
2. Sign in to the Admin Dashboard as an Admin user (`role: "admin"` in `users/{uid}`).
3. Go to **Products & Inventory** and click **Seed 56 Products**.

---

## Detailed Guides
- [Firebase Spark Setup & Security Rules](docs/FIREBASE_SETUP.md)
- [AI Instagram & WAHA Automation Setup](docs/AI_AUTOMATION_SETUP.md)
- [Deployment & Mandatory Screen Recording Checklist](docs/SUBMISSION_CHECKLIST.md)
