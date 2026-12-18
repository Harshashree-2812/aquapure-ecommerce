# AI Automation Setup Guide (Daily Instagram Post + Bonus WAHA WhatsApp Status)

## Workflow Architecture
1. **Schedule Trigger**: Runs daily at 10:00 AM (`n8n`).
2. **Google Sheets**: Reads the first row where `posted == FALSE` from `automation/products-sheet.csv`.
3. **Gemini 2.0 Flash API** *(or Groq Llama 3.3 fallback)*: Generates a conversion-focused Instagram caption + 12 water-purifier hashtags.
4. **Hugging Face Inference API (`FLUX.1-schnell`)**: Generates a photorealistic product studio image from `imagePrompt`.
5. **Cloudinary Unsigned Upload**: Uploads the binary image to a public HTTPS URL (required by Instagram Graph API).
6. **Meta Instagram Graph API**: Creates a media container (`/media`) and publishes it (`/media_publish`).
7. **Google Sheets Update**: Marks `posted = TRUE` and writes `lastPostedAt` so each day posts a fresh product without duplicates.

## Setup Steps in n8n (Cloud or Self-Hosted Docker)
1. Import `automation/aquapure-daily-instagram.json` into n8n.
2. Import `automation/products-sheet.csv` into a Google Sheet named `Products`.
3. Connect your Google Sheets OAuth credential in the two Google Sheets nodes.
4. Set n8n environment variables:
   - `GOOGLE_SHEETS_ID`
   - `GEMINI_API_KEY` (free tier via Google AI Studio)
   - `HUGGINGFACE_API_TOKEN` (free HF token with Inference permissions)
   - `CLOUDINARY_CLOUD_NAME` & `CLOUDINARY_UPLOAD_PRESET`
   - `META_INSTAGRAM_ACCOUNT_ID` & `META_PAGE_ACCESS_TOKEN` (Instagram Business/Creator account linked to a Facebook Page with `instagram_basic` and `instagram_content_publish` permissions)
5. Click **Test Workflow** to verify one run end-to-end, then toggle **Active** ON for daily execution.

> **Important:** Instagram Graph API publishing only succeeds when `META_INSTAGRAM_ACCOUNT_ID` (Business/Creator account linked to a Facebook Page) and a valid `META_PAGE_ACCESS_TOKEN` are configured.

## Bonus: WhatsApp Status Automation (WAHA)
1. Run WAHA locally via Docker:
   ```bash
   docker run -it --rm -p 3000:3000 --name waha devlikeapro/waha
   ```
2. Scan the WhatsApp Web QR code in the WAHA dashboard.
3. Import `automation/aquapure-waha-status.json` into n8n and configure `WAHA_BASE_URL` and `WAHA_API_KEY`.
