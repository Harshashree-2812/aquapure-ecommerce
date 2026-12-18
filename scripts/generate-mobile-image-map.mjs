import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const products = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'firebase', 'seed', 'products.json'), 'utf8')
);

const lines = [
  "import type { ImageSourcePropType } from 'react-native';",
  '',
  'export const PRODUCT_LOCAL_IMAGES: Record<string, ImageSourcePropType> = {',
  ...products.map(
    (x) => `  '${x.id}': require('../../assets/products/${x.id}.png'),`
  ),
  '};',
  '',
  'export function resolveProductImage(id: string, imageUrl?: string): ImageSourcePropType {',
  "  if (imageUrl && imageUrl.startsWith('http')) {",
  '    return { uri: imageUrl };',
  '  }',
  "  return PRODUCT_LOCAL_IMAGES[id] ?? PRODUCT_LOCAL_IMAGES['prod-wp-001'];",
  '}',
];

fs.writeFileSync(
  path.join(ROOT, 'mobile', 'src', 'data', 'productImages.ts'),
  lines.join('\n') + '\n',
  'utf8'
);
console.log(`Generated mobile productImages.ts with ${products.length} entries.`);
