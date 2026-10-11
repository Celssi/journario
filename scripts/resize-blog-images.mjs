#!/usr/bin/env node

/**
 * Resize blog images for web optimization.
 * Resizes images to max 1500px width at 80% quality.
 * Skips images already under 150KB.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const MAX_WIDTH = 1500;
const QUALITY = 80;
const SKIP_UNDER_KB = 150;
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const BLOG_DIR = path.join(ROOT, 'public', 'blog');
const BACKGROUND_PATH = path.join(ROOT, 'public', 'background.jpg');

async function resizeImage(filePath) {
  const stat = fs.statSync(filePath);
  const sizeKB = stat.size / 1024;

  if (sizeKB < SKIP_UNDER_KB) {
    console.log(`  Skipping (already ${Math.round(sizeKB)}KB): ${path.basename(filePath)}`);
    return { skipped: true, originalKB: sizeKB };
  }

  const buffer = await sharp(filePath)
    .resize({ width: MAX_WIDTH, withoutEnlargement: true })
    .jpeg({ quality: QUALITY })
    .toBuffer();

  const newSizeKB = buffer.length / 1024;
  fs.writeFileSync(filePath, buffer);

  console.log(
    `  Resized: ${path.basename(filePath)} ${Math.round(sizeKB)}KB → ${Math.round(newSizeKB)}KB`
  );
  return { skipped: false, originalKB: sizeKB, newKB: newSizeKB };
}

async function main() {
  console.log('Resizing blog images (max 1500px, 80% quality)...\n');

  const blogFiles = fs.readdirSync(BLOG_DIR).filter(file => file.endsWith('.jpg'));

  for (const file of blogFiles) {
    const filePath = path.join(BLOG_DIR, file);
    try {
      await resizeImage(filePath);
    } catch (err) {
      console.error(`  Error processing ${file}:`, err.message);
    }
  }

  if (fs.existsSync(BACKGROUND_PATH)) {
    console.log('\nBackground image:');
    try {
      await resizeImage(BACKGROUND_PATH);
    } catch (err) {
      console.error(`  Error processing background.jpg:`, err.message);
    }
  }

  console.log('\nDone.');
}

main();
