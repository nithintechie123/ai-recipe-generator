const multer = require("multer");
const path = require("path");

// Store the file in memory (as a Buffer), not on disk
const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  const allowedExts = /^\.(jpe?g|jfif|png|webp|gif)$/i;
  const allowedMimes = /^image\/(jpe?g|pjpeg|png|x-png|webp|gif)$/i;
  const ext = path.extname(file.originalname || "");

  const hasValidMime = allowedMimes.test(file.mimetype || "");
  const hasValidExt = !ext || allowedExts.test(ext);

  if (hasValidMime && hasValidExt) {
    cb(null, true);
  } else {
    cb(new Error("Only image files (jpeg, jpg, jfif, png, webp, gif) are allowed!"));
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
});

module.exports = upload;