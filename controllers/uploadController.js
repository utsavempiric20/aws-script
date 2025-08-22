const s3Service = require("../services/s3Service");
const {
  ALLOWED_IMAGE_TYPES,
  ALLOWED_VIDEO_TYPES,
  MAX_IMAGE_SIZE,
  MAX_VIDEO_SIZE,
  validateFiles,
} = require("../utils/fileValidation");

/**
 * Upload single image
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const uploadSingleImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "No image file provided",
      });
    }

    const file = req.file;

    // Validate file type
    if (!ALLOWED_IMAGE_TYPES.includes(file.mimetype)) {
      return res.status(400).json({
        success: false,
        message: "Invalid file type. Only images are allowed.",
        allowedTypes: ALLOWED_IMAGE_TYPES,
      });
    }

    // Validate file size
    if (file.size > MAX_IMAGE_SIZE) {
      return res.status(400).json({
        success: false,
        message: `File too large. Maximum size: ${
          MAX_IMAGE_SIZE / (1024 * 1024)
        }MB`,
      });
    }

    // Upload to S3 and get CloudFront URL
    const cloudFrontUrl = await s3Service.uploadFile(
      file.buffer,
      file.originalname,
      file.mimetype
    );

    // Simulate saving to database
    console.log("💾 Save to DB:", {
      originalName: file.originalname,
      size: file.size,
      type: file.mimetype,
      url: cloudFrontUrl,
      uploadedAt: new Date().toISOString(),
    });

    res.json({
      success: true,
      message: "Image uploaded successfully",
      data: {
        originalName: file.originalname,
        size: file.size,
        type: file.mimetype,
        url: cloudFrontUrl,
      },
    });
  } catch (error) {
    console.error("❌ Error in uploadSingleImage:", error);
    res.status(500).json({
      success: false,
      message: "Failed to upload image",
      error: error.message,
    });
  }
};

/**
 * Upload multiple images
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const uploadMultipleImages = async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        message: "No image files provided",
      });
    }

    const files = req.files;

    // Validate all files
    const validation = validateFiles(
      files,
      ALLOWED_IMAGE_TYPES,
      MAX_IMAGE_SIZE
    );
    if (!validation.isValid) {
      return res.status(400).json({
        success: false,
        message: "File validation failed",
        errors: validation.errors,
      });
    }

    // Upload all files to S3
    const cloudFrontUrls = await s3Service.uploadMultipleFiles(files);

    // Simulate saving to database
    const uploadRecords = files.map((file, index) => ({
      originalName: file.originalname,
      size: file.size,
      type: file.mimetype,
      url: cloudFrontUrls[index],
      uploadedAt: new Date().toISOString(),
    }));

    uploadRecords.forEach((record) => {
      console.log("💾 Save to DB:", record);
    });

    res.json({
      success: true,
      message: `${files.length} images uploaded successfully`,
      data: {
        count: files.length,
        files: uploadRecords,
      },
    });
  } catch (error) {
    console.error("❌ Error in uploadMultipleImages:", error);
    res.status(500).json({
      success: false,
      message: "Failed to upload images",
      error: error.message,
    });
  }
};

/**
 * Upload images and video in same request
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const uploadImagesAndVideo = async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        message: "No files provided",
      });
    }

    const files = req.files;
    const images = [];
    const videos = [];

    // Separate images and videos
    files.forEach((file) => {
      if (ALLOWED_IMAGE_TYPES.includes(file.mimetype)) {
        images.push(file);
      } else if (ALLOWED_VIDEO_TYPES.includes(file.mimetype)) {
        videos.push(file);
      }
    });

    // Validate we have at least one image and one video
    if (images.length === 0) {
      return res.status(400).json({
        success: false,
        message: "At least one image is required",
      });
    }

    if (videos.length === 0) {
      return res.status(400).json({
        success: false,
        message: "At least one video is required",
      });
    }

    if (videos.length > 1) {
      return res.status(400).json({
        success: false,
        message: "Only one video is allowed per request",
      });
    }

    // Validate image files
    const imageValidation = validateFiles(
      images,
      ALLOWED_IMAGE_TYPES,
      MAX_IMAGE_SIZE
    );
    if (!imageValidation.isValid) {
      return res.status(400).json({
        success: false,
        message: "Image validation failed",
        errors: imageValidation.errors,
      });
    }

    // Validate video file
    const videoValidation = validateFiles(
      videos,
      ALLOWED_VIDEO_TYPES,
      MAX_VIDEO_SIZE
    );
    if (!videoValidation.isValid) {
      return res.status(400).json({
        success: false,
        message: "Video validation failed",
        errors: videoValidation.errors,
      });
    }

    // Upload all files to S3
    const allFiles = [...images, ...videos];
    const cloudFrontUrls = await s3Service.uploadMultipleFiles(allFiles);

    // Separate URLs for images and video
    const imageUrls = cloudFrontUrls.slice(0, images.length);
    const videoUrl = cloudFrontUrls[images.length];

    // Simulate saving to database
    const uploadRecords = allFiles.map((file, index) => ({
      originalName: file.originalname,
      size: file.size,
      type: file.mimetype,
      url: cloudFrontUrls[index],
      category: ALLOWED_IMAGE_TYPES.includes(file.mimetype) ? "image" : "video",
      uploadedAt: new Date().toISOString(),
    }));

    uploadRecords.forEach((record) => {
      console.log("💾 Save to DB:", record);
    });

    res.json({
      success: true,
      message: "Images and video uploaded successfully",
      data: {
        images: {
          count: images.length,
          urls: imageUrls,
        },
        video: {
          count: videos.length,
          url: videoUrl,
        },
        totalFiles: allFiles.length,
      },
    });
  } catch (error) {
    console.error("❌ Error in uploadImagesAndVideo:", error);
    res.status(500).json({
      success: false,
      message: "Failed to upload files",
      error: error.message,
    });
  }
};

module.exports = {
  uploadSingleImage,
  uploadMultipleImages,
  uploadImagesAndVideo,
};
