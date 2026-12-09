import { useState, useRef, useEffect, useCallback } from "react";
import { useRecipe } from "../context/RecipeContext";

const SUPPORTED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);
const SUPPORTED_EXTENSIONS = /\.(jpe?g|png|webp|gif)$/i;
const IMAGE_EXTENSIONS = /\.(jpe?g|jfif|png|webp|gif|avif|bmp|heic|heif|svg)$/i;
const MAX_DIMENSION = 1600;

/**
 * Converts non-standard or oversized image files into a clean JPEG File
 * so the backend and Groq Vision API process them reliably and quickly.
 */
function normalizeImageFile(file) {
  const needsFormatConversion =
    !SUPPORTED_MIME_TYPES.has(file.type) || !SUPPORTED_EXTENSIONS.test(file.name);

  if (!needsFormatConversion && file.size <= 3 * 1024 * 1024) {
    return Promise.resolve(file);
  }

  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();

    img.onload = () => {
      try {
        const rawW = img.naturalWidth || img.width;
        const rawH = img.naturalHeight || img.height;
        const scale = Math.min(1, MAX_DIMENSION / Math.max(rawW, rawH, 1));
        const targetW = Math.max(32, Math.round(rawW * scale));
        const targetH = Math.max(32, Math.round(rawH * scale));

        const canvas = document.createElement("canvas");
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, targetW, targetH);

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

function ImageUploader() {
  const [preview, setPreview] = useState(null);
  const [fileName, setFileName] = useState("");
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef(null);
  const { analyzeImage, loading, loadingAction, setError } = useRecipe();
  const isAnalyzing = loading && loadingAction === "analyze";

  const handleFile = useCallback(
    async (file) => {
      if (!file) return;
      const isImage =
        file.type.startsWith("image/") || IMAGE_EXTENSIONS.test(file.name);
      if (!isImage) {
        setError("Please upload an image file (JPG, PNG, WebP, or GIF).");
        return;
      }

      setError(null);

      try {
        const uploadFile = await normalizeImageFile(file);
        setFileName(file.name || "Pasted image");

        const reader = new FileReader();
        reader.onload = (e) => setPreview(e.target.result);
        reader.readAsDataURL(uploadFile);

        await analyzeImage(uploadFile);
      } catch (err) {
        setError(err.message || "Failed to process image.");
      }
    },
    [analyzeImage, setError]
  );

  // Support Ctrl+V image pasting directly onto the page
  useEffect(() => {
    const handlePaste = (e) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (const item of items) {
        if (item.type.startsWith("image/")) {
          const pastedFile = item.getAsFile();
          if (pastedFile) {
            e.preventDefault();
            handleFile(pastedFile);
            break;
          }
        }
      }
    };
    window.addEventListener("paste", handlePaste);
    return () => window.removeEventListener("paste", handlePaste);
  }, [handleFile]);

  const handleDrop = (e) => {
    e.preventDefault();
    setDragActive(false);
    handleFile(e.dataTransfer.files[0]);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setDragActive(true);
  };

  const handleDragLeave = () => setDragActive(false);

  const handleInputChange = (e) => {
    handleFile(e.target.files[0]);
    e.target.value = "";
  };

  const handleClick = () => {
    if (!isAnalyzing) fileInputRef.current?.click();
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      handleClick();
    }
  };

  const handleClear = (e) => {
    e.stopPropagation();
    setPreview(null);
    setFileName("");
    setError(null);
  };

  return (
    <div className="image-uploader">
      <div className="section-header-row">
        <div>
          <span className="eyebrow-tag">Step 1 · Vision Scan</span>
          <h2>Upload Food Photo</h2>
          <p className="uploader-subtitle">
            Drop a photo of your fridge, counter ingredients, or a dish you want to recreate
          </p>
        </div>
        <span className="shortcut-hint" title="Paste any copied image">
          Tip: Press <kbd>Ctrl</kbd> + <kbd>V</kbd> to paste
        </span>
      </div>

      <div
        role="button"
        tabIndex={0}
        aria-label="Upload food photo"
        className={`drop-zone${dragActive ? " drag-active" : ""}${preview ? " has-preview" : ""}${isAnalyzing ? " is-analyzing" : ""}`}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onClick={handleClick}
        onKeyDown={handleKeyDown}
      >
        {preview ? (
          <div className="preview-stage">
            <img src={preview} alt="Uploaded food" className="preview-image" />
            {!isAnalyzing && (
              <div className="preview-toolbar">
                {fileName && <span className="preview-filename">{fileName}</span>}
                <div className="preview-actions">
                  <button
                    type="button"
                    className="ghost-pill-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleClick();
                    }}
                  >
                    Change photo
                  </button>
                  <button
                    type="button"
                    className="ghost-pill-btn danger"
                    onClick={handleClear}
                  >
                    Remove
                  </button>
                </div>
              </div>
            )}
            {isAnalyzing && (
              <div className="scan-overlay">
                <div className="scan-beam" />
                <div className="scan-badge">
                  <span className="spinner small" />
                  <span>Detecting ingredients with AI...</span>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="drop-zone-content">
            <span className="upload-icon" aria-hidden="true">
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="17 8 12 3 7 8" />
                <line x1="12" y1="3" x2="12" y2="15" />
              </svg>
            </span>
            <p className="drop-title">Drag &amp; drop your food photo here</p>
            <p className="or-text">or click to browse · JPG, PNG, WebP, AVIF, GIF up to 10MB</p>
          </div>
        )}

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleInputChange}
          className="file-input"
        />
      </div>
    </div>
  );
}

export default ImageUploader;
