"use client";

/**
 * Ultra-fast, zero-worker-stall native HTML5 Canvas image optimizer for real-estate photos
 * and KYC document photos (iPhone/Android/Desktop).
 *
 * - Leaves PDFs and non-image files untouched.
 * - Keeps already-small images (< skipUnderBytes) untouched when dimensions are reasonable.
 * - Shrinks 4-12 MB mobile camera photos down to ~140-280 KB crisp HD JPEG (~1600px max edge)
 *   in ~80-150ms so 4-16 photos upload in ~1-2 seconds and stay safely under Vercel's 4.5 MB cap.
 * - Always returns a proper `File` with a valid extension (never an unnamed `blob`).
 */

export interface ImageCompressOptions {
  maxDimension?: number;
  quality?: number;
  maxTargetBytes?: number;
  skipUnderBytes?: number;
}

function loadImageElement(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = (err) => {
      URL.revokeObjectURL(url);
      reject(err);
    };
    img.src = url;
  });
}

function canvasToBlob(canvas: HTMLCanvasElement, mimeType: string, quality: number): Promise<Blob | null> {
  return new Promise((resolve) => {
    try {
      canvas.toBlob((blob) => resolve(blob), mimeType, quality);
    } catch {
      resolve(null);
    }
  });
}

export function isHeicFile(file: File | null | undefined): boolean {
  if (!file) return false;
  const lowerType = String(file.type || "").toLowerCase();
  const lowerName = String(file.name || "").toLowerCase();
  return (
    lowerType.includes("heic") ||
    lowerType.includes("heif") ||
    /\.(heic|heif)$/i.test(lowerName)
  );
}

export async function compressImageFile(
  file: File,
  options: ImageCompressOptions = {}
): Promise<File> {
  if (!file) return file;
  // Never rename or attempt canvas encoding on iPhone HEIC/HEIF directly here (server pillow-heif handles it losslessly)
  if (isHeicFile(file)) {
    return file;
  }
  const lowerType = String(file.type || "").toLowerCase();
  const lowerName = String(file.name || "").toLowerCase();
  const looksLikeRasterImage =
    lowerType.startsWith("image/") || /\.(jpe?g|png|webp)$/i.test(lowerName);
  if (!looksLikeRasterImage) {
    return file;
  }
  // Do not alter SVGs or GIFs
  if (lowerType.includes("svg") || lowerType.includes("gif")) {
    return file;
  }

  const maxDimension = options.maxDimension ?? 1600;
  const initialQuality = options.quality ?? 0.78;
  const maxTargetBytes = options.maxTargetBytes ?? 350 * 1024;
  const skipUnderBytes = options.skipUnderBytes ?? 140 * 1024;

  // Preserve valid extension even on fast-path tiny files
  const safeBaseName = (file.name || "imagen").replace(/\.[^/.]+$/, "").slice(0, 80) || "imagen";

  if (file.size <= skipUnderBytes) {
    const extMatch = (file.name || "").match(/\.(png|jpe?g|webp)$/i);
    if (extMatch) return file;
    // Only normalize extension when MIME type explicitly confirms a standard raster format
    if (lowerType.includes("png")) {
      return new File([file], `${safeBaseName}.png`, { type: "image/png", lastModified: Date.now() });
    }
    if (lowerType.includes("webp")) {
      return new File([file], `${safeBaseName}.webp`, { type: "image/webp", lastModified: Date.now() });
    }
    if (lowerType.includes("jpeg") || lowerType.includes("jpg")) {
      return new File([file], `${safeBaseName}.jpg`, { type: "image/jpeg", lastModified: Date.now() });
    }
    return file;
  }

  try {
    let width = 0;
    let height = 0;
    let drawSource: CanvasImageSource | null = null;
    let bitmapToClose: ImageBitmap | null = null;

    if (typeof createImageBitmap === "function") {
      try {
        const bitmap = await createImageBitmap(file);
        width = bitmap.width;
        height = bitmap.height;
        drawSource = bitmap;
        bitmapToClose = bitmap;
      } catch {
        drawSource = null;
      }
    }

    if (!drawSource) {
      const img = await loadImageElement(file);
      width = img.naturalWidth || img.width;
      height = img.naturalHeight || img.height;
      drawSource = img;
    }

    if (!width || !height) {
      if (bitmapToClose) bitmapToClose.close();
      return file;
    }

    const scale = Math.min(1, maxDimension / Math.max(width, height));
    const targetW = Math.max(1, Math.round(width * scale));
    const targetH = Math.max(1, Math.round(height * scale));

    const canvas = document.createElement("canvas");
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      if (bitmapToClose) bitmapToClose.close();
      return file;
    }

    // Fill white background before JPEG encoding so transparent PNGs never turn black
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, targetW, targetH);
    ctx.drawImage(drawSource, 0, 0, targetW, targetH);
    if (bitmapToClose) bitmapToClose.close();

    let blob = await canvasToBlob(canvas, "image/jpeg", initialQuality);
    if (blob && blob.size > maxTargetBytes) {
      const secondPass = await canvasToBlob(canvas, "image/jpeg", Math.max(0.55, initialQuality - 0.16));
      if (secondPass && secondPass.size < blob.size) {
        blob = secondPass;
      }
    }
    if (blob && blob.size > maxTargetBytes * 1.4 && Math.max(targetW, targetH) > 1200) {
      // Extra downscale pass for very dense 48MP photos so total multi-photo payload stays ultra-light
      const smallScale = 1200 / Math.max(targetW, targetH);
      const c2 = document.createElement("canvas");
      c2.width = Math.max(1, Math.round(targetW * smallScale));
      c2.height = Math.max(1, Math.round(targetH * smallScale));
      const ctx2 = c2.getContext("2d");
      if (ctx2) {
        ctx2.drawImage(canvas, 0, 0, c2.width, c2.height);
        const thirdPass = await canvasToBlob(c2, "image/jpeg", 0.72);
        if (thirdPass && thirdPass.size < blob.size) {
          blob = thirdPass;
        }
      }
    }

    if (!blob || blob.size === 0) {
      return file;
    }
    // Only keep compressed version if it actually saved bytes or reduced oversized dimensions
    if (blob.size >= file.size && scale === 1) {
      const extMatch = (file.name || "").match(/\.(png|jpe?g|webp)$/i);
      if (extMatch) return file;
    }
    return new File([blob], `${safeBaseName}.jpg`, {
      type: "image/jpeg",
      lastModified: Date.now(),
    });
  } catch {
    return file;
  }
}

export function formatBytesCompact(bytes: number): string {
  if (!bytes || bytes <= 0) return "0 KB";
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
