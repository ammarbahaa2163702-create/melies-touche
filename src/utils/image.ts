const ALLOWED_IMAGE_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/avif',
]);
const MAX_INPUT_BYTES = 10 * 1024 * 1024; // 10 MB
const MAX_OUTPUT_BYTES = 5 * 1024 * 1024; // 5 MB

/**
 * Validates, compresses an uploaded image file, and converts it to WebP using Canvas.
 */
export async function compressToWebP(
  file: File,
  options: { maxWidth?: number; maxHeight?: number; quality?: number } = {}
): Promise<{ blob: Blob; dataUrl: string; extension: string }> {
  if (!file.type || !ALLOWED_IMAGE_TYPES.has(file.type.toLowerCase())) {
    throw new Error('صيغة الملف غير مدعومة. يرجى اختيار صورة بصيغة JPG أو PNG أو WebP.');
  }
  if (file.size > MAX_INPUT_BYTES) {
    throw new Error('حجم الصورة كبير جداً (الحد الأقصى 10 ميجابايت). يرجى اختيار صورة أصغر.');
  }

  const { maxWidth = 1400, maxHeight = 1400, quality = 0.84 } = options;

  const img = await loadImageFromFile(file);
  let { width, height } = img;

  if (width > maxWidth || height > maxHeight) {
    const ratio = Math.min(maxWidth / width, maxHeight / height);
    width = Math.round(width * ratio);
    height = Math.round(height * ratio);
  }

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('تعذر معالجة الصورة على هذا المتصفح.');
  }
  ctx.drawImage(img, 0, 0, width, height);

  const mimeType = 'image/webp';
  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => {
        if (b) resolve(b);
        else reject(new Error('تعذر تحويل الصورة إلى WebP.'));
      },
      mimeType,
      quality
    );
  });

  if (blob.size > MAX_OUTPUT_BYTES) {
    throw new Error('حجم الصورة بعد الضغط لا يزال أكبر من 5 ميجابايت.');
  }

  const dataUrl = await blobToDataUrl(blob);
  const extension = blob.type === 'image/webp' ? 'webp' : 'jpg';
  return { blob, dataUrl, extension };
}

function loadImageFromFile(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('ملف الصورة تالف أو غير صالح.'));
    };
    img.src = url;
  });
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Failed to read blob'));
    reader.readAsDataURL(blob);
  });
}

export function slugify(input: string): string {
  const cleaned = input
    .toLowerCase()
    .trim()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9\u0600-\u06FF\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
  return cleaned || `item-${Date.now()}`;
}
