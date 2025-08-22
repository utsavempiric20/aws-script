import React from "react";
import { Toaster } from "react-hot-toast";
import UploadInterface from "./components/UploadInterface";
import "./App.css";

function App() {
  return (
    <div className="App">
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: "#363636",
            color: "#fff",
          },
          success: {
            duration: 3000,
            iconTheme: {
              primary: "#10b981",
              secondary: "#fff",
            },
          },
          error: {
            duration: 5000,
            iconTheme: {
              primary: "#ef4444",
              secondary: "#fff",
            },
          },
        }}
      />

      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
        <div className="container mx-auto px-4 py-8">
          <header className="text-center mb-12">
            <h1 className="text-5xl font-bold text-white mb-4">
              AWS S3 Upload
            </h1>
            <p className="text-xl text-gray-300 max-w-2xl mx-auto">
              Upload images and videos to AWS S3 with CloudFront CDN
              integration. Fast, secure, and scalable file hosting.
            </p>
          </header>

          <UploadInterface />
        </div>
      </div>
    </div>
  );
}

export default App;
