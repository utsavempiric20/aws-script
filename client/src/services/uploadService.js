import axios from "axios";

// Create axios instance with base configuration
const api = axios.create({
  baseURL: "/api/upload",
  timeout: 300000, // 5 minutes for large uploads
  headers: {
    "Content-Type": "multipart/form-data",
  },
});

// Request interceptor for logging
api.interceptors.request.use(
  (config) => {
    console.log(
      `🚀 Making ${config.method?.toUpperCase()} request to: ${config.url}`
    );
    return config;
  },
  (error) => {
    console.error("❌ Request error:", error);
    return Promise.reject(error);
  }
);

// Response interceptor for logging
api.interceptors.response.use(
  (response) => {
    console.log(`✅ Response from ${response.config.url}:`, response.data);
    return response;
  },
  (error) => {
    console.error(
      `❌ Response error from ${error.config?.url}:`,
      error.response?.data || error.message
    );
    return Promise.reject(error);
  }
);

/**
 * Upload single image
 * @param {FormData} formData - Form data containing the image file
 * @returns {Promise<Object>} - Response object
 */
export const uploadSingleImage = async (formData) => {
  try {
    const response = await api.post("/image", formData);
    return response.data;
  } catch (error) {
    if (error.response?.data) {
      throw new Error(error.response.data.message || "Upload failed");
    }
    throw new Error(error.message || "Network error");
  }
};

/**
 * Upload multiple images
 * @param {FormData} formData - Form data containing multiple image files
 * @returns {Promise<Object>} - Response object
 */
export const uploadMultipleImages = async (formData) => {
  try {
    const response = await api.post("/images", formData);
    return response.data;
  } catch (error) {
    if (error.response?.data) {
      throw new Error(error.response.data.message || "Upload failed");
    }
    throw new Error(error.message || "Network error");
  }
};

/**
 * Upload images and video together
 * @param {FormData} formData - Form data containing images and video files
 * @returns {Promise<Object>} - Response object
 */
export const uploadImagesAndVideo = async (formData) => {
  try {
    const response = await api.post("/images-video", formData);
    return response.data;
  } catch (error) {
    if (error.response?.data) {
      throw new Error(error.response.data.message || "Upload failed");
    }
    throw new Error(error.message || "Network error");
  }
};

/**
 * Get upload progress for large files
 * @param {FormData} formData - Form data to upload
 * @param {Function} onProgress - Progress callback function
 * @param {string} endpoint - API endpoint to use
 * @returns {Promise<Object>} - Response object
 */
export const uploadWithProgress = async (formData, onProgress, endpoint) => {
  try {
    const response = await api.post(endpoint, formData, {
      onUploadProgress: (progressEvent) => {
        if (onProgress && progressEvent.total) {
          const percentCompleted = Math.round(
            (progressEvent.loaded * 100) / progressEvent.total
          );
          onProgress(percentCompleted);
        }
      },
    });
    return response.data;
  } catch (error) {
    if (error.response?.data) {
      throw new Error(error.response.data.message || "Upload failed");
    }
    throw new Error(error.message || "Network error");
  }
};

export default {
  uploadSingleImage,
  uploadMultipleImages,
  uploadImagesAndVideo,
  uploadWithProgress,
};
