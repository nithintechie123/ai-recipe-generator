const SUPPORTED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);
const SUPPORTED_EXTENSIONS = /\.(jpe?g|png|webp|gif)$/i;
const IMAGE_EXTENSIONS = /\.(jpe?g|jfif|png|webp|gif|avif|bmp|heic|heif|svg)$/i;
const MAX_DIMENSION_PX = 1600;
const MAX_PASSTHROUGH_BYTES = 3 * 1024 * 1024;

/**
 * Checks MIME type and file extension because some browsers leave file.type empty for .jfif/.avif.
 */
export function isImageFile(file) {
  if (!file) return false;
  return file.type.startsWith("image/") || IMAGE_EXTENSIONS.test(file.name);
}

/**
 * Converts non-standard or oversized images (e.g. AVIF, JFIF, BMP, large camera photos)
 * into a bounded JPEG File accepted by the backend and Groq Vision API.
 */
export function normalizeImageFile(file) {
  const needsConversion =
    !SUPPORTED_MIME_TYPES.has(file.type) || !SUPPORTED_EXTENSIONS.test(file.name);

  if (!needsConversion && file.size <= MAX_PASSTHROUGH_BYTES) {
    return Promise.resolve(file);
  }

  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();

    img.onload = () => {
      try {
        const rawW = img.naturalWidth || img.width;
        const rawH = img.naturalHeight || img.height;
        const scale = Math.min(1, MAX_DIMENSION_PX / Math.max(rawW, rawH, 1));

        // Groq Vision requires at least 32px in each dimension
        const targetW = Math.max(32, Math.round(rawW * scale));
        const targetH = Math.max(32, Math.round(rawH * scale));

        const canvas = document.createElement("canvas");
        canvas.width = targetW;
        canvas.height = targetH;
        canvas.getContext("2d").drawImage(img, 0, 0, targetW, targetH);

        canvas.toBlob(
          (blob) => {
            URL.revokeObjectURL(objectUrl);
            if (!blob) {
              reject(new Error("Could not convert image to JPEG."));
              return;
            }
            const baseName = file.name.replace(/\.[^/.]+$/, "") || "upload";
            resolve(new File([blob], `${baseName}.jpg`, { type: "image/jpeg" }));
          },
          "image/jpeg",
          0.9
        );
      } catch (err) {
        URL.revokeObjectURL(objectUrl);
        reject(err);
      }
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(
        new Error(
          "Unsupported or unreadable image format. Please use JPG, PNG, WebP, or GIF."
        )
      );
    };

    img.src = objectUrl;
  });
}
