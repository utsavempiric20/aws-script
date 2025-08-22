const { S3Client, PutObjectCommand } = require("@aws-sdk/client-s3");
const { getSignedUrl } = require("@aws-sdk/s3-request-presigner");

class S3Service {
  constructor() {
    this.s3Client = new S3Client({
      region: process.env.AWS_REGION,
      credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
      },
    });

    this.bucketName = process.env.AWS_S3_BUCKET_NAME;
    this.cloudFrontDomain = process.env.AWS_CLOUDFRONT_DOMAIN;
  }

  /**
   * Generate a unique filename with timestamp
   * @param {string} originalName - Original filename
   * @param {string} prefix - Folder prefix (e.g., 'images', 'videos')
   * @returns {string} - Unique filename
   */
  generateUniqueFileName(originalName, prefix = "uploads") {
    const timestamp = Date.now();
    const randomString = Math.random().toString(36).substring(2, 15);
    const extension = originalName.split(".").pop();
    const fileName = originalName.split(".").slice(0, -1).join(".");

    return `${prefix}/${timestamp}-${randomString}-${fileName}.${extension}`;
  }

  /**
   * Upload a single file to S3
   * @param {Buffer} fileBuffer - File buffer
   * @param {string} fileName - File name
   * @param {string} contentType - MIME type
   * @returns {Promise<string>} - CloudFront URL
   */
  async uploadFile(fileBuffer, fileName, contentType) {
    try {
      const key = this.generateUniqueFileName(
        fileName,
        this.getFilePrefix(contentType)
      );

      const uploadParams = {
        Bucket: this.bucketName,
        Key: key,
        Body: fileBuffer,
        ContentType: contentType,
        ACL: process.env.AWS_S3_ACL || "public-read",
        CacheControl: "max-age=31536000", // 1 year cache
      };

      const command = new PutObjectCommand(uploadParams);
      await this.s3Client.send(command);

      // Generate CloudFront URL
      const cloudFrontUrl = `https://${this.cloudFrontDomain}/${key}`;

      console.log(`✅ File uploaded successfully: ${cloudFrontUrl}`);
      return cloudFrontUrl;
    } catch (error) {
      console.error("❌ Error uploading file to S3:", error);
      throw new Error(`Failed to upload file: ${error.message}`);
    }
  }

  /**
   * Upload multiple files to S3
   * @param {Array} files - Array of file objects with buffer, name, and type
   * @returns {Promise<Array>} - Array of CloudFront URLs
   */
  async uploadMultipleFiles(files) {
    try {
      const uploadPromises = files.map((file) =>
        this.uploadFile(file.buffer, file.originalname, file.mimetype)
      );

      const urls = await Promise.all(uploadPromises);
      console.log(`✅ ${files.length} files uploaded successfully`);
      return urls;
    } catch (error) {
      console.error("❌ Error uploading multiple files:", error);
      throw new Error(`Failed to upload multiple files: ${error.message}`);
    }
  }

  /**
   * Determine file prefix based on content type
   * @param {string} contentType - MIME type
   * @returns {string} - Folder prefix
   */
  getFilePrefix(contentType) {
    if (contentType.startsWith("image/")) {
      return "images";
    } else if (contentType.startsWith("video/")) {
      return "videos";
    } else {
      return "uploads";
    }
  }

  /**
   * Validate file type
   * @param {string} contentType - MIME type
   * @param {Array} allowedTypes - Array of allowed MIME types
   * @returns {boolean} - Whether file type is allowed
   */
  validateFileType(contentType, allowedTypes) {
    return allowedTypes.includes(contentType);
  }

  /**
   * Validate file size
   * @param {number} fileSize - File size in bytes
   * @param {number} maxSize - Maximum file size in bytes
   * @returns {boolean} - Whether file size is within limit
   */
  validateFileSize(fileSize, maxSize) {
    return fileSize <= maxSize;
  }
}

module.exports = new S3Service();
