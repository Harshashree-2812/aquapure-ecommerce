/**
 * Upload all 56 product PNGs from admin/public/products/ to Cloudinary (unsigned preset)
 * and optionally update firebase/seed/products.json + admin/src/data/seedProducts.json
 * with the live Cloudinary CDN URLs.
 *
 * Usage:
 *   CLOUDINARY_CLOUD_NAME=xxx CLOUDINARY_UPLOAD_PRESET=yyy node scripts/upload-to-cloudinary.mjs
 */
import fs from 'node:fs';
import path from 'node:path';

const CLOUD_NAME = process.env.CLOUDINARY_CLOUD_NAME;
const UPLOAD_PRESET = process.env.CLOUDINARY_UPLOAD_PRESET;

if (!CLOUD_NAME || !UPLOAD_PRESET) {
  console.error(
    'Missing CLOUDINARY_CLOUD_NAME or CLOUDINARY_UPLOAD_PRESET environment variables.'
  );
  process.exit(1);
}

const ROOT = path.resolve(import.meta.dirname, '..');
const SEED_PATH = path.join(ROOT, 'firebase', 'seed', 'products.json');
const ADMIN_SEED_PATH = path.join(ROOT, 'admin', 'src', 'data', 'seedProducts.json');
const IMAGES_DIR = path.join(ROOT, 'admin', 'public', 'products');

const products = JSON.parse(fs.readFileSync(SEED_PATH, 'utf8'));

async function uploadOne(filePath, publicId) {
  const buffer = fs.readFileSync(filePath);
  const form = new FormData();
  form.append('file', new Blob([buffer], { type: 'image/png' }), `${publicId}.png`);
  form.append('upload_preset', UPLOAD_PRESET);
  form.append('folder', 'aquapure/products');
  form.append('public_id', publicId);

  const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`, {
    method: 'POST',
    body: form,
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Cloudinary upload failed for ${publicId}: ${res.status} ${errText}`);
  }
  const data = await res.json();
  return data.secure_url;
}

for (const product of products) {
  const localFile = path.join(IMAGES_DIR, `${product.id}.png`);
  if (!fs.existsSync(localFile)) {
    console.warn(`Skipping missing local image: ${localFile}`);
    continue;
  }
  const url = await uploadOne(localFile, product.id);
  product.imageUrl = url;
  console.log(`Uploaded ${product.sku} -> ${url}`);
}

const formatted = JSON.stringify(products, null, 2) + '\n';
fs.writeFileSync(SEED_PATH, formatted, 'utf8');
fs.writeFileSync(ADMIN_SEED_PATH, formatted, 'utf8');
console.log('Updated seed products JSON files with live Cloudinary URLs.');
