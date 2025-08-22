import React, { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { Upload, X, Image as ImageIcon, CheckCircle } from "lucide-react";
import toast from "react-hot-toast";
import { uploadSingleImage } from "../services/uploadService";

const SingleImageUpload = () => {
  const [selectedFile, setSelectedFile] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadedUrl, setUploadedUrl] = useState("");

  const onDrop = useCallback((acceptedFiles) => {
    if (acceptedFiles.length > 0) {
      const file = acceptedFiles[0];

      // Validate file type
      if (!file.type.startsWith("image/")) {
        toast.error("Please select an image file");
        return;
      }

      // Validate file size (10MB)
      if (file.size > 10 * 1024 * 1024) {
        toast.error("File size must be less than 10MB");
        return;
      }

      setSelectedFile(file);
      setUploadedUrl("");
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "image/*": [".jpeg", ".jpg", ".png", ".gif", ".webp", ".svg"],
    },
    multiple: false,
  });

  const handleUpload = async () => {
    if (!selectedFile) {
      toast.error("Please select a file first");
      return;
    }

    setIsUploading(true);

    try {
      const formData = new FormData();
      formData.append("image", selectedFile);

      const response = await uploadSingleImage(formData);

      if (response.success) {
        setUploadedUrl(response.data.url);
        toast.success("Image uploaded successfully!");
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

  const clearSelection = () => {
    setSelectedFile(null);
    setUploadedUrl("");
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-white mb-2">
          Single Image Upload
        </h2>
        <p className="text-gray-300">
          Drag and drop an image file or click to browse
        </p>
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

        {!selectedFile ? (
          <div className="space-y-4">
            <div className="w-20 h-20 bg-gray-700/50 rounded-full flex items-center justify-center mx-auto">
              <Upload className="w-10 h-10 text-gray-400" />
            </div>
            <div>
              <p className="text-lg text-white font-medium">
                {isDragActive ? "Drop the image here" : "Drag & drop an image"}
              </p>
              <p className="text-gray-400 mt-1">or click to select a file</p>
            </div>
            <p className="text-sm text-gray-500">
              Supports: JPEG, PNG, GIF, WebP, SVG (Max: 10MB)
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center mx-auto">
              <ImageIcon className="w-10 h-10 text-green-400" />
            </div>
            <div>
              <p className="text-lg text-white font-medium">
                {selectedFile.name}
              </p>
              <p className="text-gray-400 mt-1">
                {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
              </p>
            </div>
            <button
              onClick={(e) => {
                e.stopPropagation();
                clearSelection();
              }}
              className="inline-flex items-center space-x-2 px-4 py-2 bg-red-500/20 text-red-400 rounded-lg hover:bg-red-500/30 transition-colors"
            >
              <X size={16} />
              <span>Remove</span>
            </button>
          </div>
        )}
      </div>

      {/* Upload Button */}
      {selectedFile && !uploadedUrl && (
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
                <span>Uploading...</span>
              </>
            ) : (
              <>
                <Upload size={20} />
                <span>Upload Image</span>
              </>
            )}
          </button>
        </div>
      )}

      {/* Success Result */}
      {uploadedUrl && (
        <div className="bg-green-500/20 border border-green-500/30 rounded-2xl p-6">
          <div className="flex items-center space-x-3 mb-4">
            <CheckCircle className="w-6 h-6 text-green-400" />
            <h3 className="text-lg font-semibold text-green-400">
              Upload Successful!
            </h3>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-gray-300">File:</span>
              <span className="text-white font-medium">
                {selectedFile.name}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-300">Size:</span>
              <span className="text-white font-medium">
                {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-300">CloudFront URL:</span>
              <a
                href={uploadedUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-400 hover:text-blue-300 break-all"
              >
                {uploadedUrl}
              </a>
            </div>
          </div>

          <button
            onClick={clearSelection}
            className="mt-4 w-full px-4 py-2 bg-white/10 text-white rounded-lg hover:bg-white/20 transition-colors"
          >
            Upload Another Image
          </button>
        </div>
      )}
    </div>
  );
};

export default SingleImageUpload;
