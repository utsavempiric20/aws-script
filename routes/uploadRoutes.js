const express = require("express");
const multer = require("multer");
const {
  uploadSingleImage,
  uploadMultipleImages,
  uploadImagesAndVideo,
} = require("../controllers/uploadController");

const router = express.Router();

// Configure multer for memory storage
const storage = multer.memoryStorage();

// File filter function
const fileFilter = (req, file, cb) => {
  // Allow images and videos
  if (
    file.mimetype.startsWith("image/") ||
    file.mimetype.startsWith("video/")
  ) {
    cb(null, true);
  } else {
    cb(
      new Error("Invalid file type. Only images and videos are allowed."),
      false
    );
  }
};

// Multer configuration
const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 100 * 1024 * 1024, // 100MB max file size
    files: 10, // Maximum 10 files per request
  },
});

// Single image upload
const singleImageUpload = upload.single("image");

// Multiple images upload
const multipleImagesUpload = upload.array("images", 10); // Max 10 images

// Images + video upload
const imagesVideoUpload = upload.fields([
  { name: "images", maxCount: 9 }, // Max 9 images
  { name: "video", maxCount: 1 }, // Max 1 video
]);

// Routes

/**
 * POST /upload/image
 * Upload single image
 */
router.post("/image", (req, res, next) => {
  singleImageUpload(req, res, (err) => {
    if (err instanceof multer.MulterError) {
      if (err.code === "LIMIT_FILE_SIZE") {
        return res.status(400).json({
          success: false,
          message: "File too large. Maximum size: 100MB",
        });
      }
      if (err.code === "LIMIT_FILE_COUNT") {
        return res.status(400).json({
          success: false,
          message: "Too many files. Maximum: 1 file",
        });
      }
      return res.status(400).json({
        success: false,
        message: `Upload error: ${err.message}`,
      });
    } else if (err) {
      return res.status(400).json({
        success: false,
        message: err.message,
      });
    }

    // Call controller
    uploadSingleImage(req, res);
  });
});

/**
 * POST /upload/images
 * Upload multiple images
 */
router.post("/images", (req, res, next) => {
  multipleImagesUpload(req, res, (err) => {
    if (err instanceof multer.MulterError) {
      if (err.code === "LIMIT_FILE_SIZE") {
        return res.status(400).json({
          success: false,
          message: "File too large. Maximum size: 100MB",
        });
      }
      if (err.code === "LIMIT_FILE_COUNT") {
        return res.status(400).json({
          success: false,
          message: "Too many files. Maximum: 10 images",
        });
      }
      return res.status(400).json({
        success: false,
        message: `Upload error: ${err.message}`,
      });
    } else if (err) {
      return res.status(400).json({
        success: false,
        message: err.message,
      });
    }

    // Call controller
    uploadMultipleImages(req, res);
  });
});

/**
 * POST /upload/images-video
 * Upload images + video in same request
 */
router.post("/images-video", (req, res, next) => {
  imagesVideoUpload(req, res, (err) => {
    if (err instanceof multer.MulterError) {
      if (err.code === "LIMIT_FILE_SIZE") {
        return res.status(400).json({
          success: false,
          message: "File too large. Maximum size: 100MB",
        });
      }
      if (err.code === "LIMIT_FILE_COUNT") {
        return res.status(400).json({
          success: false,
          message: "Too many files. Maximum: 9 images + 1 video",
        });
      }
      return res.status(400).json({
        success: false,
        message: `Upload error: ${err.message}`,
      });
    } else if (err) {
      return res.status(400).json({
        success: false,
        message: err.message,
      });
    }

    // Call controller
    uploadImagesAndVideo(req, res);
  });
});

module.exports = router;
