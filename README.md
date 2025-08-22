# AWS S3 Upload App

A full-stack Node.js + Express + React application for uploading images and videos to AWS S3 with CloudFront CDN integration.

## 🚀 Features

- **Single Image Upload**: Upload one image file with validation
- **Multiple Images Upload**: Upload up to 10 images simultaneously
- **Mixed Upload**: Upload images and video together in one request
- **AWS S3 Integration**: Direct upload to S3 buckets
- **CloudFront CDN**: Global content delivery with optimized URLs
- **File Validation**: Type and size validation for all uploads
- **Modern UI**: Beautiful React interface with drag-and-drop
- **Real-time Feedback**: Toast notifications and progress indicators

## 🏗️ Architecture

```
├── Backend (Node.js + Express)
│   ├── routes/          # API route definitions
│   ├── controllers/     # Business logic for each route
│   ├── services/        # AWS S3 upload service
│   └── utils/           # Helper functions and validation
├── Frontend (React)
│   ├── components/      # React components
│   ├── services/        # API service layer
│   └── styles/          # CSS and Tailwind configuration
└── Configuration
    ├── .env.example     # Environment variables template
    └── package.json     # Dependencies and scripts
```

## 📋 Prerequisites

- Node.js 16+ and npm
- AWS Account with S3 bucket and CloudFront distribution
- AWS credentials (Access Key ID and Secret Access Key)

## 🛠️ Setup Instructions

### 1. Clone and Install Dependencies

```bash
# Clone the repository
git clone <repository-url>
cd aws-s3-upload-app

# Install backend dependencies
npm install

# Install frontend dependencies
cd client
npm install
cd ..
```

### 2. Environment Configuration

Copy the environment template and configure your AWS credentials:

```bash
cp env.example .env
```

Edit `.env` with your AWS configuration:

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# AWS Configuration
AWS_ACCESS_KEY_ID=your_access_key_here
AWS_SECRET_ACCESS_KEY=your_secret_key_here
AWS_REGION=us-east-1
AWS_S3_BUCKET_NAME=your-bucket-name
AWS_CLOUDFRONT_DOMAIN=your-cloudfront-domain.cloudfront.net

# Optional: AWS S3 Configuration
AWS_S3_FORCE_PATH_STYLE=false
AWS_S3_ACL=public-read
```

### 3. AWS S3 Bucket Setup

1. Create an S3 bucket in your AWS account
2. Configure bucket permissions for public read access
3. Set up CORS policy for your domain
4. Create a CloudFront distribution pointing to your S3 bucket

#### S3 Bucket CORS Policy Example:

```json
[
  {
    "AllowedHeaders": ["*"],
    "AllowedMethods": ["GET", "POST", "PUT"],
    "AllowedOrigins": ["http://localhost:3000", "https://yourdomain.com"],
    "ExposeHeaders": []
  }
]
```

#### S3 Bucket Policy Example:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "PublicReadGetObject",
      "Effect": "Allow",
      "Principal": "*",
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::your-bucket-name/*"
    }
  ]
}
```

### 4. Run the Application

```bash
# Development mode (runs both backend and frontend)
npm run dev:full

# Or run separately:

# Backend only
npm run dev

# Frontend only (in another terminal)
npm run client

# Production build
npm run build
```

## 📡 API Endpoints

### 1. Single Image Upload

```
POST /api/upload/image
Content-Type: multipart/form-data

Body: image (file)
```

**Response:**

```json
{
  "success": true,
  "message": "Image uploaded successfully",
  "data": {
    "originalName": "example.jpg",
    "size": 1024000,
    "type": "image/jpeg",
    "url": "https://cdn.example.com/images/123456-abc123-example.jpg"
  }
}
```

### 2. Multiple Images Upload

```
POST /api/upload/images
Content-Type: multipart/form-data

Body: images[] (files, max 10)
```

**Response:**

```json
{
  "success": true,
  "message": "3 images uploaded successfully",
  "data": {
    "count": 3,
    "files": [
      {
        "originalName": "image1.jpg",
        "size": 1024000,
        "type": "image/jpeg",
        "url": "https://cdn.example.com/images/123456-abc123-image1.jpg",
        "uploadedAt": "2024-01-01T12:00:00.000Z"
      }
    ]
  }
}
```

### 3. Images + Video Upload

```
POST /api/upload/images-video
Content-Type: multipart/form-data

Body:
  - images[] (files, max 9)
  - video (file, max 1)
```

**Response:**

```json
{
  "success": true,
  "message": "Images and video uploaded successfully",
  "data": {
    "images": {
      "count": 2,
      "urls": ["https://cdn.example.com/images/..."]
    },
    "video": {
      "count": 1,
      "url": "https://cdn.example.com/videos/..."
    },
    "totalFiles": 3
  }
}
```

## 🔧 Configuration Options

### File Size Limits

- **Images**: Maximum 10MB per file
- **Videos**: Maximum 100MB per file
- **Total**: Maximum 10 files per request

### Supported File Types

- **Images**: JPEG, JPG, PNG, GIF, WebP, SVG
- **Videos**: MP4, AVI, MOV, WMV, FLV, WebM, MKV

### AWS S3 Settings

- **Storage Class**: Standard
- **ACL**: Public Read (configurable)
- **Cache Control**: 1 year (configurable)
- **File Naming**: Timestamp + Random String + Original Name

## 🎨 Frontend Features

- **Responsive Design**: Works on all device sizes
- **Drag & Drop**: Intuitive file selection
- **Real-time Validation**: Immediate feedback on file selection
- **Progress Indicators**: Visual feedback during uploads
- **Toast Notifications**: Success/error messages
- **Tabbed Interface**: Easy switching between upload types
- **Modern UI**: Glass morphism design with Tailwind CSS

## 🚀 Deployment

### Backend Deployment

1. Set `NODE_ENV=production` in your environment
2. Use a process manager like PM2
3. Configure reverse proxy (Nginx/Apache)
4. Set up SSL certificates

### Frontend Deployment

1. Build the production bundle: `npm run build`
2. Serve the `build` folder from your web server
3. Configure your reverse proxy to forward API calls to the backend

### Environment Variables for Production

```env
NODE_ENV=production
PORT=5000
AWS_ACCESS_KEY_ID=your_production_key
AWS_SECRET_ACCESS_KEY=your_production_secret
AWS_REGION=us-east-1
AWS_S3_BUCKET_NAME=your_production_bucket
AWS_CLOUDFRONT_DOMAIN=your_production_cdn.cloudfront.net
```

## 🔒 Security Considerations

- **File Validation**: Server-side validation of file types and sizes
- **AWS IAM**: Use least-privilege IAM roles for S3 access
- **CORS**: Configure CORS policies appropriately
- **Rate Limiting**: Consider implementing rate limiting for production
- **HTTPS**: Always use HTTPS in production

## 🧪 Testing

```bash
# Run backend tests
npm test

# Run frontend tests
cd client
npm test
```

## 📝 Logging

The application includes comprehensive logging:

- **Request Logging**: All API requests are logged with Morgan
- **Upload Logging**: File upload details are logged to console
- **Error Logging**: Detailed error information for debugging
- **Database Simulation**: Console logs simulate database operations

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For support and questions:

- Create an issue in the repository
- Check the AWS documentation for S3 and CloudFront setup
- Review the environment configuration examples

## 🔄 Updates and Maintenance

- Keep AWS SDK packages updated
- Monitor CloudFront distribution performance
- Review S3 bucket access logs
- Update security policies as needed
