import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const products = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'firebase', 'seed', 'products.json'), 'utf8')
);
const hdr = 'sku,name,category,price,dealerPrice,description,imagePrompt,posted,lastPostedAt';
const esc = (v) => '"' + String(v).replace(/"/g, '""') + '"';
const rows = products.map((x) =>
  [
    x.sku,
    x.name,
    x.category,
    x.price,
    x.dealerPrice,
    x.description,
    `Studio product photo of ${x.name}, sleek water purifier on bright aqua marble counter`,
    'FALSE',
    '',
  ]
    .map(esc)
    .join(',')
);

fs.mkdirSync(path.join(ROOT, 'automation'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'automation', 'products-sheet.csv'), [hdr, ...rows].join('\n'));
console.log(`Wrote ${rows.length} rows to automation/products-sheet.csv`);
