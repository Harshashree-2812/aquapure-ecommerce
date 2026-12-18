import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { Resvg } = require('@resvg/resvg-js');

const ROOT = path.resolve(import.meta.dirname, '..');
const PRODUCTS_JSON = path.join(ROOT, 'firebase', 'seed', 'products.json');
const ADMIN_OUT = path.join(ROOT, 'admin', 'public', 'products');
const MOBILE_OUT = path.join(ROOT, 'mobile', 'assets', 'products');

fs.mkdirSync(ADMIN_OUT, { recursive: true });
fs.mkdirSync(MOBILE_OUT, { recursive: true });

const products = JSON.parse(fs.readFileSync(PRODUCTS_JSON, 'utf8'));

const PALETTES = [
  ['#e0f7ff', '#bae6fd', '#0369a1', '#0ea5e9'],
  ['#ecfeff', '#cffafe', '#0e7490', '#06b6d4'],
  ['#eff6ff', '#dbeafe', '#1d4ed8', '#3b82f6'],
  ['#f0fdf4', '#dcfce7', '#047857', '#10b981'],
];

function drawHardware(product, idx) {
  const [, , primary, accent] = PALETTES[idx % PALETTES.length];
  const cat = product.category;

  if (cat === 'Water Purifiers') {
    const isCopper = product.name.toLowerCase().includes('copper');
    const isBlack = product.name.toLowerCase().includes('luxe') || product.name.toLowerCase().includes('glass');
    const bodyFill = isBlack ? '#0f172a' : '#ffffff';
    const trimColor = isCopper ? '#b45309' : accent;
    return `
      <ellipse cx="256" cy="435" rx="110" ry="16" fill="#0369a1" opacity="0.14"/>
      <rect x="148" y="84" width="216" height="334" rx="28" fill="${bodyFill}" stroke="#cbd5e1" stroke-width="4"/>
      <rect x="164" y="100" width="184" height="145" rx="18" fill="${isBlack ? '#1e293b' : '#f1f5f9'}"/>
      <rect x="176" y="116" width="160" height="44" rx="10" fill="#020617"/>
      <text x="256" y="144" text-anchor="middle" fill="#38bdf8" font-family="Arial,sans-serif" font-size="18" font-weight="bold">TDS 048 ppm</text>
      <rect x="168" y="256" width="176" height="130" rx="14" fill="#bae6fd" opacity="0.85"/>
      <path d="M168 308 Q212 292 256 308 T344 308 L344 386 L168 386 Z" fill="${trimColor}" opacity="0.45"/>
      <rect x="242" y="346" width="28" height="46" rx="6" fill="#334155"/>
      <circle cx="256" cy="340" r="10" fill="${trimColor}"/>
      <text x="256" y="220" text-anchor="middle" fill="${primary}" font-family="Arial,sans-serif" font-size="14" font-weight="bold">AQUAPURE RO+UV</text>
    `;
  }

  if (cat === 'RO Systems') {
    return `
      <ellipse cx="256" cy="432" rx="135" ry="16" fill="#0369a1" opacity="0.14"/>
      <rect x="112" y="116" width="288" height="295" rx="18" fill="#f8fafc" stroke="#94a3b8" stroke-width="4"/>
      <rect x="134" y="142" width="52" height="220" rx="14" fill="#ffffff" stroke="${primary}" stroke-width="4"/>
      <rect x="200" y="142" width="52" height="220" rx="14" fill="#ffffff" stroke="${accent}" stroke-width="4"/>
      <rect x="266" y="142" width="52" height="220" rx="14" fill="#e0f2fe" stroke="${primary}" stroke-width="4"/>
      <rect x="134" y="132" width="52" height="24" rx="6" fill="${primary}"/>
      <rect x="200" y="132" width="52" height="24" rx="6" fill="${accent}"/>
      <rect x="266" y="132" width="52" height="24" rx="6" fill="${primary}"/>
      <circle cx="358" cy="182" r="24" fill="#ffffff" stroke="#334155" stroke-width="4"/>
      <line x1="358" y1="182" x2="371" y2="170" stroke="#ef4444" stroke-width="3"/>
      <rect x="334" y="232" width="48" height="120" rx="10" fill="#0f172a"/>
      <circle cx="358" cy="260" r="7" fill="#22c55e"/>
      <circle cx="358" cy="285" r="7" fill="#38bdf8"/>
    `;
  }

  if (cat === 'UV Purifiers') {
    return `
      <ellipse cx="256" cy="432" rx="120" ry="15" fill="#0369a1" opacity="0.14"/>
      <rect x="120" y="188" width="272" height="96" rx="22" fill="#e2e8f0" stroke="#64748b" stroke-width="4"/>
      <rect x="144" y="204" width="224" height="64" rx="12" fill="#f8fafc"/>
      <rect x="160" y="220" width="192" height="32" rx="16" fill="#38bdf8" opacity="0.65"/>
      <rect x="160" y="226" width="192" height="20" rx="10" fill="#7dd3fc"/>
      <rect x="150" y="148" width="24" height="44" rx="6" fill="${primary}"/>
      <rect x="338" y="148" width="24" height="44" rx="6" fill="${primary}"/>
      <rect x="176" y="316" width="160" height="68" rx="14" fill="#0f172a"/>
      <text x="256" y="356" text-anchor="middle" fill="#38bdf8" font-family="Arial,sans-serif" font-size="18" font-weight="bold">UV-C 254nm</text>
    `;
  }

  if (cat === 'Water Dispensers') {
    return `
      <ellipse cx="256" cy="442" rx="95" ry="14" fill="#0369a1" opacity="0.14"/>
      <rect x="176" y="76" width="160" height="84" rx="20" fill="#bae6fd" opacity="0.7" stroke="#38bdf8" stroke-width="3"/>
      <rect x="168" y="156" width="176" height="270" rx="18" fill="#ffffff" stroke="#cbd5e1" stroke-width="4"/>
      <rect x="184" y="176" width="144" height="92" rx="12" fill="#f1f5f9"/>
      <rect x="206" y="194" width="22" height="36" rx="6" fill="#ef4444"/>
      <rect x="245" y="194" width="22" height="36" rx="6" fill="#64748b"/>
      <rect x="284" y="194" width="22" height="36" rx="6" fill="#0ea5e9"/>
      <rect x="184" y="284" width="144" height="122" rx="10" fill="#e2e8f0"/>
      <text x="256" y="350" text-anchor="middle" fill="${primary}" font-family="Arial,sans-serif" font-size="15" font-weight="bold">HOT · COLD</text>
    `;
  }

  if (cat === 'Water Pumps') {
    return `
      <ellipse cx="256" cy="415" rx="125" ry="16" fill="#0369a1" opacity="0.15"/>
      <rect x="128" y="186" width="180" height="132" rx="26" fill="#1e293b" stroke="#0f172a" stroke-width="4"/>
      <rect x="148" y="206" width="96" height="92" rx="10" fill="#334155"/>
      <rect x="288" y="170" width="96" height="164" rx="18" fill="${primary}" stroke="#0f172a" stroke-width="4"/>
      <circle cx="336" cy="252" r="28" fill="#ffffff"/>
      <circle cx="336" cy="252" r="14" fill="${accent}"/>
      <rect x="144" y="318" width="220" height="24" rx="6" fill="#475569"/>
      <rect x="166" y="156" width="54" height="30" rx="6" fill="#b45309"/>
      <text x="218" y="258" text-anchor="middle" fill="#38bdf8" font-family="Arial,sans-serif" font-size="16" font-weight="bold">125 PSI</text>
    `;
  }

  if (cat === 'Filters') {
    const isCarbon = product.name.toLowerCase().includes('carbon');
    const isMembrane = product.name.toLowerCase().includes('membrane');
    const cylColor = isCarbon ? '#1e293b' : isMembrane ? '#0284c7' : '#ffffff';
    return `
      <ellipse cx="256" cy="434" rx="90" ry="14" fill="#0369a1" opacity="0.14"/>
      <rect x="196" y="96" width="120" height="320" rx="22" fill="${cylColor}" stroke="#94a3b8" stroke-width="4"/>
      <rect x="196" y="96" width="120" height="32" rx="10" fill="${primary}"/>
      <rect x="196" y="384" width="120" height="32" rx="10" fill="${primary}"/>
      <rect x="214" y="172" width="84" height="156" rx="10" fill="#ffffff" opacity="0.9"/>
      <text x="256" y="240" text-anchor="middle" fill="${primary}" font-family="Arial,sans-serif" font-size="16" font-weight="bold">AQUAPURE</text>
      <text x="256" y="266" text-anchor="middle" fill="#475569" font-family="Arial,sans-serif" font-size="13" font-weight="bold">CARTRIDGE</text>
    `;
  }

  if (cat === 'Replacement Parts') {
    return `
      <ellipse cx="256" cy="420" rx="115" ry="15" fill="#0369a1" opacity="0.14"/>
      <rect x="150" y="156" width="212" height="176" rx="24" fill="#1e293b" stroke="#0f172a" stroke-width="4"/>
      <rect x="174" y="180" width="164" height="72" rx="12" fill="${primary}"/>
      <circle cx="212" cy="292" r="18" fill="#d97706"/>
      <circle cx="300" cy="292" r="18" fill="#d97706"/>
      <rect x="236" y="122" width="40" height="34" rx="6" fill="#64748b"/>
      <text x="256" y="222" text-anchor="middle" fill="#ffffff" font-family="Arial,sans-serif" font-size="17" font-weight="bold">OEM PART</text>
    `;
  }

  // Accessories
  return `
    <ellipse cx="256" cy="420" rx="110" ry="14" fill="#0369a1" opacity="0.14"/>
    <rect x="176" y="114" width="160" height="276" rx="28" fill="#ffffff" stroke="${primary}" stroke-width="5"/>
    <rect x="200" y="146" width="112" height="76" rx="12" fill="#0f172a"/>
    <text x="256" y="192" text-anchor="middle" fill="#22d3ee" font-family="Arial,sans-serif" font-size="22" font-weight="bold">054 ppm</text>
    <circle cx="256" cy="284" r="34" fill="#e0f2fe" stroke="${accent}" stroke-width="4"/>
    <path d="M256 266 L268 288 A12 12 0 1 1 244 288 Z" fill="${primary}"/>
    <text x="256" y="356" text-anchor="middle" fill="#334155" font-family="Arial,sans-serif" font-size="14" font-weight="bold">${product.sku}</text>
  `;
}

function escapeXml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildSvg(product, idx) {
  const [bg1, bg2, primary] = PALETTES[idx % PALETTES.length];
  const safeName = escapeXml(product.name.slice(0, 44));
  const safeSku = escapeXml(product.sku);
  return `
    <svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${bg1}"/>
          <stop offset="100%" stop-color="${bg2}"/>
        </linearGradient>
      </defs>
      <rect width="512" height="512" rx="36" fill="url(#bg)"/>
      <circle cx="430" cy="84" r="64" fill="#ffffff" opacity="0.35"/>
      <circle cx="84" cy="430" r="80" fill="#ffffff" opacity="0.3"/>
      ${drawHardware(product, idx)}
      <rect x="28" y="24" width="150" height="32" rx="16" fill="#ffffff" opacity="0.9"/>
      <text x="103" y="45" text-anchor="middle" fill="${primary}" font-family="Arial,sans-serif" font-size="13" font-weight="bold">${safeSku}</text>
      <rect x="28" y="456" width="456" height="34" rx="12" fill="#ffffff" opacity="0.92"/>
      <text x="256" y="478" text-anchor="middle" fill="#0f172a" font-family="Arial,sans-serif" font-size="14" font-weight="bold">${safeName}</text>
    </svg>
  `;
}

let count = 0;
for (let i = 0; i < products.length; i++) {
  const product = products[i];
  const svg = buildSvg(product, i);
  const resvg = new Resvg(svg, { fitTo: { mode: 'width', value: 512 } });
  const pngBuffer = resvg.render().asPng();
  const filename = `${product.id}.png`;
  fs.writeFileSync(path.join(ADMIN_OUT, filename), pngBuffer);
  fs.writeFileSync(path.join(MOBILE_OUT, filename), pngBuffer);
  count++;
}

console.log(`Generated ${count} studio product PNGs in admin/public/products and mobile/assets/products.`);
