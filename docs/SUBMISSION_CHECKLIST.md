# Deployment & Final Submission Checklist

## 1. Deploy Admin Panel on Vercel
1. Push repository to GitHub.
2. Import the repository in **Vercel** and set **Root Directory** to `admin`.
3. Framework Preset: **Vite**. Build Command: `npm run build`. Output Directory: `dist`.
4. Add Environment Variables in Vercel Project Settings:
   - `VITE_FIREBASE_API_KEY`
   - `VITE_FIREBASE_AUTH_DOMAIN`
   - `VITE_FIREBASE_PROJECT_ID`
   - `VITE_FIREBASE_STORAGE_BUCKET`
   - `VITE_FIREBASE_MESSAGING_SENDER_ID`
   - `VITE_FIREBASE_APP_ID`
   - `VITE_RAZORPAY_KEY_ID` (`rzp_test_...`)
   - `RAZORPAY_KEY_SECRET` (Server-only secret — NEVER prefix with `VITE_` or `EXPO_PUBLIC_`)
   - `RESEND_API_KEY` (Optional, for real email alerts)
5. Copy the deployed Vercel URL into `mobile/.env` as `EXPO_PUBLIC_API_BASE_URL`.

## 2. Build Android APK (Expo EAS)
```bash
cd mobile
npx eas-cli@latest login
npx eas-cli@latest build -p android --profile preview
```

## 3. Project Links Checklist
- [ ] GitHub Repository URL
- [ ] Vercel Live Admin Dashboard URL
- [ ] Expo / Android APK Download Link
- [ ] Firebase Project ID (`aquapure-...`)
- [ ] Instagram Business Handle (for AI Daily Post demo)
- [ ] Screen Recording Link (2:40 – 3:00 min)

## 4. Mandatory Screen Recording Script (2:40 – 3:00 min)
- **0:00 – 0:25**: Open Mobile App -> AquaPure Splash screen -> Customer Login -> Home banners & 8 categories.
- **0:25 – 0:50**: Catalog (56 products), Search & Category filter -> Open Product Details -> Image Zoom -> Add to Cart.
- **0:50 – 1:25**: Cart -> Checkout -> OpenStreetMap Location Pin -> Razorpay Test Payment -> Payment Success & Order ID (`AQP-...`).
- **1:25 – 1:55**: Switch to Admin Web Dashboard (Vercel) & Firebase Console -> Show the exact same `AQP-...` Order ID appearing automatically in real time -> Update order status to `confirmed`/`shipped`.
- **1:55 – 2:25**: Dealer registration/pending check -> Approve Dealer in Admin Dashboard -> Dealer logs in, sees Wholesale Pricing + MOQ, places bulk order.
- **2:25 – 2:55**: Open n8n AI Automation workflow -> Trigger run (Google Sheets -> Gemini Caption -> HF Image -> Cloudinary -> Instagram Graph API) -> Show published Instagram post.
