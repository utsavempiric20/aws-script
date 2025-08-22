/**
 * File validation utilities
 */

// Allowed file types
const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/gif",
  "image/webp",
  "image/svg+xml",
];

const ALLOWED_VIDEO_TYPES = [
  "video/mp4",
  "video/avi",
  "video/mov",
  "video/wmv",
  "video/flv",
  "video/webm",
  "video/mkv",
];

// File size limits (in bytes)
const MAX_IMAGE_SIZE = 10 * 1024 * 1024; // 10MB
const MAX_VIDEO_SIZE = 100 * 1024 * 1024; // 100MB

/**
 * Validate if file is an image
 * @param {string} mimetype - File MIME type
 * @returns {boolean} - Whether file is a valid image
 */
const isValidImage = (mimetype) => {
  return ALLOWED_IMAGE_TYPES.includes(mimetype);
};

/**
 * Validate if file is a video
 * @param {string} mimetype - File MIME type
 * @returns {boolean} - Whether file is a valid video
 */
const isValidVideo = (mimetype) => {
  return ALLOWED_VIDEO_TYPES.includes(mimetype);
};

/**
 * Validate file size
 * @param {number} size - File size in bytes
 * @param {string} type - File type ('image' or 'video')
 * @returns {boolean} - Whether file size is valid
 */
const isValidFileSize = (size, type) => {
  const maxSize = type === "video" ? MAX_VIDEO_SIZE : MAX_IMAGE_SIZE;
  return size <= maxSize;
};

/**
 * Get file extension from filename
 * @param {string} filename - Original filename
 * @returns {string} - File extension
 */
const getFileExtension = (filename) => {
  return filename.split(".").pop().toLowerCase();
};

/**
 * Generate human-readable file size
 * @param {number} bytes - File size in bytes
 * @returns {string} - Human-readable file size
 */
const formatFileSize = (bytes) => {
  if (bytes === 0) return "0 Bytes";

  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
};

/**
 * Validate multiple files
 * @param {Array} files - Array of file objects
 * @param {Array} allowedTypes - Array of allowed MIME types
 * @param {number} maxSize - Maximum file size in bytes
 * @returns {Object} - Validation result with errors array
 */
const validateFiles = (files, allowedTypes, maxSize) => {
  const errors = [];

  files.forEach((file, index) => {
    if (!allowedTypes.includes(file.mimetype)) {
      errors.push(
        `File ${index + 1}: Invalid file type. Allowed: ${allowedTypes.join(
          ", "
        )}`
      );
    }

    if (file.size > maxSize) {
      errors.push(
        `File ${index + 1}: File too large. Max size: ${formatFileSize(
          maxSize
        )}`
      );
    }
  });

  return {
    isValid: errors.length === 0,
    errors,
  };
};

module.exports = {
  ALLOWED_IMAGE_TYPES,
  ALLOWED_VIDEO_TYPES,
  MAX_IMAGE_SIZE,
  MAX_VIDEO_SIZE,
  isValidImage,
  isValidVideo,
  isValidFileSize,
  getFileExtension,
  formatFileSize,
  validateFiles,
};
