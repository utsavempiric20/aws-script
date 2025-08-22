import React, { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import {
  Upload,
  X,
  Image as ImageIcon,
  Video,
  CheckCircle,
  Trash2,
} from "lucide-react";
import toast from "react-hot-toast";
import { uploadImagesAndVideo } from "../services/uploadService";

const ImagesVideoUpload = () => {
  const [selectedImages, setSelectedImages] = useState([]);
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadResult, setUploadResult] = useState(null);

  const onDrop = useCallback(
    (acceptedFiles) => {
      if (acceptedFiles.length > 0) {
        const images = [];
        const videos = [];

        acceptedFiles.forEach((file) => {
          if (file.type.startsWith("image/")) {
            if (file.size > 10 * 1024 * 1024) {
              toast.error(`${file.name} is too large (max 10MB)`);
              return;
            }
            images.push(file);
          } else if (file.type.startsWith("video/")) {
            if (file.size > 100 * 1024 * 1024) {
              toast.error(`${file.name} is too large (max 100MB)`);
              return;
            }
            videos.push(file);
          } else {
            toast.error(`${file.name} is not a valid file type`);
          }
        });

        // Add images (max 9)
        if (images.length > 0) {
          const newImages = [...selectedImages, ...images].slice(0, 9);
          setSelectedImages(newImages);
        }

        // Add video (max 1)
        if (videos.length > 0 && !selectedVideo) {
          setSelectedVideo(videos[0]);
        } else if (videos.length > 0 && selectedVideo) {
          toast.error("Only one video is allowed per upload");
        }

        setUploadResult(null);
      }
    },
    [selectedImages, selectedVideo]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "image/*": [".jpeg", ".jpg", ".png", ".gif", ".webp", ".svg"],
      "video/*": [".mp4", ".avi", ".mov", ".wmv", ".flv", ".webm", ".mkv"],
    },
    multiple: true,
  });

  const removeImage = (index) => {
    setSelectedImages((prev) => prev.filter((_, i) => i !== index));
    setUploadResult(null);
  };

  const removeVideo = () => {
    setSelectedVideo(null);
    setUploadResult(null);
  };

  const clearAll = () => {
    setSelectedImages([]);
    setSelectedVideo(null);
    setUploadResult(null);
  };

  const handleUpload = async () => {
    if (selectedImages.length === 0) {
      toast.error("Please select at least one image");
      return;
    }

    if (!selectedVideo) {
      toast.error("Please select a video file");
      return;
    }

    setIsUploading(true);

    try {
      const formData = new FormData();

      // Add images
      selectedImages.forEach((image) => {
        formData.append("images", image);
      });

      // Add video
      formData.append("video", selectedVideo);

      const response = await uploadImagesAndVideo(formData);

      if (response.success) {
        setUploadResult(response.data);
        toast.success("Files uploaded successfully!");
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

  const canUpload = selectedImages.length > 0 && selectedVideo;

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-white mb-2">
          Images + Video Upload
        </h2>
        <p className="text-gray-300">
          Upload multiple images and one video together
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

        <div className="space-y-4">
          <div className="w-20 h-20 bg-gray-700/50 rounded-full flex items-center justify-center mx-auto">
            <Upload className="w-10 h-10 text-gray-400" />
          </div>
          <div>
            <p className="text-lg text-white font-medium">
              {isDragActive
                ? "Drop files here"
                : "Drag & drop images and video"}
            </p>
            <p className="text-gray-400 mt-1">or click to select files</p>
          </div>
          <p className="text-sm text-gray-500">
            Images: JPEG, PNG, GIF, WebP, SVG (Max: 10MB each, 9 total)
            <br />
            Video: MP4, AVI, MOV, WMV, FLV, WebM, MKV (Max: 100MB, 1 file)
          </p>
        </div>
      </div>

      {/* Selected Files */}
      {(selectedImages.length > 0 || selectedVideo) && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-white">Selected Files</h3>
            <button
              onClick={clearAll}
              className="inline-flex items-center space-x-2 px-3 py-2 bg-red-500/20 text-red-400 rounded-lg hover:bg-red-500/30 transition-colors"
            >
              <Trash2 size={16} />
              <span>Clear All</span>
            </button>
          </div>

          {/* Images Section */}
          {selectedImages.length > 0 && (
            <div className="space-y-4">
              <h4 className="text-md font-medium text-gray-300">
                Images ({selectedImages.length}/9)
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {selectedImages.map((file, index) => (
                  <div
                    key={index}
                    className="bg-white/10 rounded-xl p-4 flex items-center space-x-3"
                  >
                    <div className="w-12 h-12 bg-blue-500/20 rounded-lg flex items-center justify-center">
                      <ImageIcon className="w-6 h-6 text-blue-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-white font-medium truncate">
                        {file.name}
                      </p>
                      <p className="text-gray-400 text-sm">
                        {(file.size / 1024 / 1024).toFixed(2)} MB
                      </p>
                    </div>
                    <button
                      onClick={() => removeImage(index)}
                      className="p-1 hover:bg-red-500/20 rounded-lg transition-colors"
                    >
                      <X size={16} className="text-red-400" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Video Section */}
          {selectedVideo && (
            <div className="space-y-4">
              <h4 className="text-md font-medium text-gray-300">Video (1/1)</h4>
              <div className="bg-white/10 rounded-xl p-4 flex items-center space-x-3">
                <div className="w-12 h-12 bg-purple-500/20 rounded-lg flex items-center justify-center">
                  <Video className="w-6 h-6 text-purple-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-white font-medium truncate">
                    {selectedVideo.name}
                  </p>
                  <p className="text-gray-400 text-sm">
                    {(selectedVideo.size / 1024 / 1024).toFixed(2)} MB
                  </p>
                </div>
                <button
                  onClick={removeVideo}
                  className="p-1 hover:bg-red-500/20 rounded-lg transition-colors"
                >
                  <X size={16} className="text-red-400" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Upload Button */}
      {canUpload && !uploadResult && (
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
                <span>Uploading files...</span>
              </>
            ) : (
              <>
                <Upload size={20} />
                <span>Upload {selectedImages.length} Images + Video</span>
              </>
            )}
          </button>
        </div>
      )}

      {/* Success Result */}
      {uploadResult && (
        <div className="bg-green-500/20 border border-green-500/30 rounded-2xl p-6">
          <div className="flex items-center space-x-3 mb-4">
            <CheckCircle className="w-6 h-6 text-green-400" />
            <h3 className="text-lg font-semibold text-green-400">
              Upload Successful!
            </h3>
          </div>

          <div className="space-y-4">
            <div className="grid md:grid-cols-2 gap-6">
              {/* Images Result */}
              <div className="space-y-3">
                <h4 className="font-medium text-green-400">
                  Images ({uploadResult.images.count})
                </h4>
                <div className="space-y-2 max-h-32 overflow-y-auto">
                  {uploadResult.images.urls.map((url, index) => (
                    <div key={index} className="flex items-center space-x-2">
                      <span className="text-gray-400 text-sm">
                        {index + 1}.
                      </span>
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

              {/* Video Result */}
              <div className="space-y-3">
                <h4 className="font-medium text-green-400">
                  Video ({uploadResult.video.count})
                </h4>
                <div className="space-y-2">
                  <a
                    href={uploadResult.video.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-400 hover:text-blue-300 break-all text-sm"
                  >
                    {uploadResult.video.url}
                  </a>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-green-500/30">
              <div className="flex items-center justify-between">
                <span className="text-gray-300">Total Files:</span>
                <span className="text-white font-medium">
                  {uploadResult.totalFiles}
                </span>
              </div>
            </div>
          </div>

          <button
            onClick={clearAll}
            className="mt-4 w-full px-4 py-2 bg-white/10 text-white rounded-lg hover:bg-white/20 transition-colors"
          >
            Upload More Files
          </button>
        </div>
      )}
    </div>
  );
};

export default ImagesVideoUpload;
