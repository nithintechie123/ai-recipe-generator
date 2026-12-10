const multer = require("multer");
const path = require("path");

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024;
const ALLOWED_EXTENSIONS = /^\.(jpe?g|jfif|png|webp|gif)$/i;
const ALLOWED_MIME_TYPES = /^image\/(jpe?g|pjpeg|png|x-png|webp|gif)$/i;

/**
 * Validates that an uploaded file is a supported raster image before buffering it in memory.
 */
const fileFilter = (req, file, cb) => {
  const ext = path.extname(file.originalname || "");
  const hasValidMime = ALLOWED_MIME_TYPES.test(file.mimetype || "");
  // Allow extensionless blobs (e.g. canvas conversions) when the MIME type is valid
  const hasValidExt = !ext || ALLOWED_EXTENSIONS.test(ext);

  if (hasValidMime && hasValidExt) {
    return cb(null, true);
  }
  return cb(new Error("Only image files (jpeg, jpg, jfif, png, webp, gif) are allowed!"));
};

const upload = multer({
  storage: multer.memoryStorage(),
  fileFilter,
  limits: { fileSize: MAX_FILE_SIZE_BYTES },
});

module.exports = upload;
