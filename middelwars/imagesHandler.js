const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Ensure uploads directory exists
const uploadsDir = 'uploads/comments';
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Define storage for uploaded files
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir); // Destination folder for uploaded files
  },
  filename: (req, file, cb) => {
    // Create unique filename with timestamp and original extension
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    cb(null, `comment-${uniqueSuffix}${ext}`);
  },
});

// Filter to accept only image files
const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image/')) {
    cb(null, true); // Accept the file
  } else {
    cb(new Error('Only image files are allowed'), false);
  }
};

// Configure multer with updated settings
const upload = multer({
  storage,
  fileFilter,
  limits: { 
    fileSize: 5 * 1024 * 1024, // Max file size: 5MB
    files: 10 // Maximum 10 files per request
  },
});

// Export different configurations for different use cases
const imagesHandler = {
  // For single image upload
  single: (fieldName = 'image') => upload.single(fieldName),
  
  // For multiple images upload
  multiple: (fieldName = 'images', maxCount = 10) => upload.array(fieldName, maxCount),
  
  // For mixed form data with multiple files
  fields: (fields) => upload.fields(fields),
  
  // For any files
  any: () => upload.any(),
  
  // Error handler middleware
  errorHandler: (error, req, res, next) => {
    if (error instanceof multer.MulterError) {
      if (error.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({ 
          success: false,
          message: 'File too large. Maximum size is 5MB.' 
        });
      }
      if (error.code === 'LIMIT_FILE_COUNT') {
        return res.status(400).json({ 
          success: false,
          message: 'Too many files. Maximum is 10 files.' 
        });
      }
      if (error.code === 'LIMIT_UNEXPECTED_FILE') {
        return res.status(400).json({ 
          success: false,
          message: 'Unexpected file field.' 
        });
      }
    }
    
    if (error.message === 'Only image files are allowed') {
      return res.status(400).json({ 
        success: false,
        message: 'Only image files are allowed.' 
      });
    }
    
    next(error);
  }
};

module.exports = imagesHandler;