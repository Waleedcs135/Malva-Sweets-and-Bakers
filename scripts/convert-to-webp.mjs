import { readdir, stat, unlink } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const IMAGES_DIR = path.resolve(process.cwd(), 'public', 'images');
const SUPPORTED_EXTS = new Set(['.jpg', '.jpeg', '.png']);

async function getImageFiles(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await getImageFiles(fullPath)));
    } else if (SUPPORTED_EXTS.has(path.extname(entry.name).toLowerCase())) {
      files.push(fullPath);
    }
  }

  return files;
}

async function convertAll() {
  const files = await getImageFiles(IMAGES_DIR);

  if (files.length === 0) {
    console.log('No JPG/JPEG/PNG files found in public/images.');
    return;
  }

  let totalBefore = 0;
  let totalAfter = 0;

  for (const filePath of files) {
    const ext = path.extname(filePath);
    const webpPath = filePath.slice(0, -ext.length) + '.webp';

    const beforeStat = await stat(filePath);
    totalBefore += beforeStat.size;

    await sharp(filePath)
      .webp({ quality: 80 })
      .toFile(webpPath);

    const afterStat = await stat(webpPath);
    totalAfter += afterStat.size;

    await unlink(filePath);

    const savedPct = (((beforeStat.size - afterStat.size) / beforeStat.size) * 100).toFixed(1);
    console.log(
      `Converted: ${path.relative(IMAGES_DIR, filePath)} -> ${path.basename(webpPath)} (${(beforeStat.size / 1024).toFixed(1)} KB -> ${(afterStat.size / 1024).toFixed(1)} KB, ${savedPct}% saved)`
    );
  }

  const totalSaved = (((totalBefore - totalAfter) / totalBefore) * 100).toFixed(1);
  console.log(
    `\nDone! Converted ${files.length} images: ${(totalBefore / 1024).toFixed(1)} KB -> ${(totalAfter / 1024).toFixed(1)} KB (${totalSaved}% reduction)`
  );
}

convertAll().catch((err) => {
  console.error('WebP conversion failed:', err);
  process.exit(1);
});
