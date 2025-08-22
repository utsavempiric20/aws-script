import React, { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import {
  Upload,
  X,
  Image as ImageIcon,
  CheckCircle,
  Trash2,
} from "lucide-react";
import toast from "react-hot-toast";
import { uploadMultipleImages } from "../services/uploadService";

const MultipleImagesUpload = () => {
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadedUrls, setUploadedUrls] = useState([]);

  const onDrop = useCallback((acceptedFiles) => {
    if (acceptedFiles.length > 0) {
      // Validate file types and sizes
      const validFiles = acceptedFiles.filter((file) => {
        if (!file.type.startsWith("image/")) {
          toast.error(`${file.name} is not an image file`);
          return false;
        }

        if (file.size > 10 * 1024 * 1024) {
          toast.error(`${file.name} is too large (max 10MB)`);
          return false;
        }

        return true;
      });

      if (validFiles.length > 0) {
        setSelectedFiles((prev) => [...prev, ...validFiles]);
        setUploadedUrls([]);
      }
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "image/*": [".jpeg", ".jpg", ".png", ".gif", ".webp", ".svg"],
    },
    multiple: true,
  });

  const removeFile = (index) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
    setUploadedUrls([]);
  };

  const clearAll = () => {
    setSelectedFiles([]);
    setUploadedUrls([]);
  };

  const handleUpload = async () => {
    if (selectedFiles.length === 0) {
      toast.error("Please select files first");
      return;
    }

    if (selectedFiles.length > 10) {
      toast.error("Maximum 10 images allowed");
      return;
    }

    setIsUploading(true);

    try {
      const formData = new FormData();
      selectedFiles.forEach((file) => {
        formData.append("images", file);
      });

      const response = await uploadMultipleImages(formData);

      if (response.success) {
        setUploadedUrls(response.data.files.map((f) => f.url));
        toast.success(`${selectedFiles.length} images uploaded successfully!`);
      } else {
        toast.error(response.message || "Upload failed");
      }
    } catch (error) {
      console.error("Upload error:", error);
      toast.error("Upload failed. Please try again.");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-white mb-2">
          Multiple Images Upload
        </h2>
        <p className="text-gray-300">Upload up to 10 images at once</p>
      </div>

      {/* Drop Zone */}
      <div
        {...getRootProps()}
        className={`border-2 border-dashed rounded-2xl p-8 text-center transition-all duration-200 cursor-pointer ${
          isDragActive
            ? "border-blue-400 bg-blue-500/10"
            : "border-gray-600 hover:border-gray-500 hover:bg-white/5"
        }`}
      >
        <input {...getInputProps()} />

        <div className="space-y-4">
          <div className="w-20 h-20 bg-gray-700/50 rounded-full flex items-center justify-center mx-auto">
            <Upload className="w-10 h-10 text-gray-400" />
          </div>
          <div>
            <p className="text-lg text-white font-medium">
              {isDragActive ? "Drop images here" : "Drag & drop images"}
            </p>
            <p className="text-gray-400 mt-1">or click to select files</p>
          </div>
          <p className="text-sm text-gray-500">
            Supports: JPEG, PNG, GIF, WebP, SVG (Max: 10MB each, 10 files total)
          </p>
        </div>
      </div>

      {/* Selected Files */}
      {selectedFiles.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-white">
              Selected Files ({selectedFiles.length}/10)
            </h3>
            <button
              onClick={clearAll}
              className="inline-flex items-center space-x-2 px-3 py-2 bg-red-500/20 text-red-400 rounded-lg hover:bg-red-500/30 transition-colors"
            >
              <Trash2 size={16} />
              <span>Clear All</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {selectedFiles.map((file, index) => (
              <div
                key={index}
                className="bg-white/10 rounded-xl p-4 flex items-center space-x-3"
              >
                <div className="w-12 h-12 bg-blue-500/20 rounded-lg flex items-center justify-center">
                  <ImageIcon className="w-6 h-6 text-blue-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-white font-medium truncate">{file.name}</p>
                  <p className="text-gray-400 text-sm">
                    {(file.size / 1024 / 1024).toFixed(2)} MB
                  </p>
                </div>
                <button
                  onClick={() => removeFile(index)}
                  className="p-1 hover:bg-red-500/20 rounded-lg transition-colors"
                >
                  <X size={16} className="text-red-400" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Upload Button */}
      {selectedFiles.length > 0 && uploadedUrls.length === 0 && (
        <div className="text-center">
          <button
            onClick={handleUpload}
            disabled={isUploading}
            className={`inline-flex items-center space-x-2 px-8 py-3 rounded-xl font-semibold transition-all duration-200 ${
              isUploading
                ? "bg-gray-600 text-gray-300 cursor-not-allowed"
                : "bg-blue-600 hover:bg-blue-700 text-white shadow-lg hover:shadow-xl"
            }`}
          >
            {isUploading ? (
              <>
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span>Uploading {selectedFiles.length} images...</span>
              </>
            ) : (
              <>
                <Upload size={20} />
                <span>Upload {selectedFiles.length} Images</span>
              </>
            )}
          </button>
        </div>
      )}

      {/* Success Result */}
      {uploadedUrls.length > 0 && (
        <div className="bg-green-500/20 border border-green-500/30 rounded-2xl p-6">
          <div className="flex items-center space-x-3 mb-4">
            <CheckCircle className="w-6 h-6 text-green-400" />
            <h3 className="text-lg font-semibold text-green-400">
              Upload Successful!
            </h3>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-gray-300">Files Uploaded:</span>
              <span className="text-white font-medium">
                {selectedFiles.length}
              </span>
            </div>

            <div className="space-y-2">
              <span className="text-gray-300">CloudFront URLs:</span>
              <div className="space-y-2 max-h-40 overflow-y-auto">
                {uploadedUrls.map((url, index) => (
                  <div key={index} className="flex items-center space-x-2">
                    <span className="text-gray-400 text-sm">{index + 1}.</span>
                    <a
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-400 hover:text-blue-300 break-all text-sm"
                    >
                      {url}
                    </a>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <button
            onClick={clearAll}
            className="mt-4 w-full px-4 py-2 bg-white/10 text-white rounded-lg hover:bg-white/20 transition-colors"
          >
            Upload More Images
          </button>
        </div>
      )}
    </div>
  );
};

export default MultipleImagesUpload;
