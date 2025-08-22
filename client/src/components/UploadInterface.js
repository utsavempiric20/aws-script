import React, { useState } from "react";
import { Upload, Image, Video, FileImage, FileVideo } from "lucide-react";
import SingleImageUpload from "./SingleImageUpload";
import MultipleImagesUpload from "./MultipleImagesUpload";
import ImagesVideoUpload from "./ImagesVideoUpload";

const UploadInterface = () => {
  const [activeTab, setActiveTab] = useState("single");

  const tabs = [
    {
      id: "single",
      label: "Single Image",
      icon: Image,
      description: "Upload one image file",
    },
    {
      id: "multiple",
      label: "Multiple Images",
      icon: FileImage,
      description: "Upload multiple images at once",
    },
    {
      id: "mixed",
      label: "Images + Video",
      icon: FileVideo,
      description: "Upload images and video together",
    },
  ];

  return (
    <div className="max-w-4xl mx-auto">
      {/* Tab Navigation */}
      <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-2 mb-8">
        <div className="flex space-x-2">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 flex items-center justify-center space-x-3 px-6 py-4 rounded-xl transition-all duration-200 ${
                  activeTab === tab.id
                    ? "bg-white/20 text-white shadow-lg"
                    : "text-gray-300 hover:text-white hover:bg-white/5"
                }`}
              >
                <Icon size={20} />
                <div className="text-left">
                  <div className="font-semibold">{tab.label}</div>
                  <div className="text-sm opacity-75">{tab.description}</div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Upload Content */}
      <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-8">
        {activeTab === "single" && <SingleImageUpload />}
        {activeTab === "multiple" && <MultipleImagesUpload />}
        {activeTab === "mixed" && <ImagesVideoUpload />}
      </div>

      {/* Features Section */}
      <div className="mt-12 grid md:grid-cols-3 gap-6">
        <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 text-center">
          <div className="w-16 h-16 bg-blue-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
            <Upload className="w-8 h-8 text-blue-400" />
          </div>
          <h3 className="text-xl font-semibold text-white mb-2">Fast Upload</h3>
          <p className="text-gray-300">
            Direct upload to AWS S3 with optimized performance
          </p>
        </div>

        <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 text-center">
          <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
            <Image className="w-8 h-8 text-green-400" />
          </div>
          <h3 className="text-xl font-semibold text-white mb-2">
            CloudFront CDN
          </h3>
          <p className="text-gray-300">
            Global content delivery for lightning-fast access
          </p>
        </div>

        <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 text-center">
          <div className="w-16 h-16 bg-purple-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
            <Video className="w-8 h-8 text-purple-400" />
          </div>
          <h3 className="text-xl font-semibold text-white mb-2">
            Secure Storage
          </h3>
          <p className="text-gray-300">
            Enterprise-grade security with AWS infrastructure
          </p>
        </div>
      </div>
    </div>
  );
};

export default UploadInterface;
