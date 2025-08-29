const { CommentService } = require("../services");
const fs = require('fs').promises;
const path = require('path');

class CommentController {
  // Get all comments
  getAllComments = async (req, res, next) => {
    try {
      const comments = await CommentService.getAllComments();
      return res.status(200).json({ 
        success: true,
        comments: comments 
      });
    } catch (error) {
      next(error);
    }
  };


createComment = async (req, res, next) => {
  try {
    const { qcmId } = req.params;
   
    const content = req.body.content;
    const userId = req.body.userId;
  
    // Check if multer middleware ran
    if (req.files === undefined && req.file === undefined) {
     
      return res.status(500).json({
        success: false,
        message: "Server configuration error - file upload middleware not working"
      });
    }
    
    // Validate required fields
    if (!content || content.trim().length === 0) {
      // Clean up uploaded files if validation fails
      if (req.files && req.files.length > 0) {
        await this.cleanupFiles(req.files);
      }
      return res.status(400).json({ 
        success: false,
        message: "Content is required" 
      });
    }

    if (!userId || userId.trim().length === 0) {
      if (req.files && req.files.length > 0) {
        await this.cleanupFiles(req.files);
      }
      return res.status(400).json({ 
        success: false,
        message: "User ID is required" 
      });
    }

    if (!qcmId || qcmId.trim().length === 0) {
      if (req.files && req.files.length > 0) {
        await this.cleanupFiles(req.files);
      }
      return res.status(400).json({ 
        success: false,
        message: "QCM ID is required" 
      });
    }

    // Process uploaded files
    const imageUrls = req.files?.map(file => ({
      url: `/uploads/comments/${file.filename}`,
      originalName: file.originalname,
      size: file.size,
      mimetype: file.mimetype
    })) || [];

    
    const comment = await CommentService.createComment(
      qcmId.trim(),
      userId.trim(),
      content.trim(),
      imageUrls
    );


    return res.status(201).json({
      success: true,
      message: "Comment created successfully",
      data: comment
    });

  } catch (error) {
    
    // Clean up uploaded files if there's an error
    if (req.files && req.files.length > 0) {
      await this.cleanupFiles(req.files);
    }
    next(error);
  }
};

  // Get all comments for a specific QCM
  getCommentsByQCMId = async (req, res, next) => {
    try {
      const { qcmId } = req.params;
      const { page = 1, limit = 10 } = req.query;
      
      const comments = await CommentService.getCommentsByQCMId(qcmId, {
        page: parseInt(page),
        limit: parseInt(limit)
      });
      
      return res.status(200).json({
        success: true,
        data: comments
      });
    } catch (error) {
      next(error);
    }
  };

  // Get a comment by its ID
  getCommentById = async (req, res, next) => {
    try {
      const { commentId } = req.params;
      const comment = await CommentService.getCommentById(commentId);

      if (!comment) {
        return res.status(404).json({ 
          success: false,
          message: 'Comment not found' 
        });
      }

      return res.status(200).json({
        success: true,
        data: comment
      });
    } catch (error) {
      next(error);
    }
  };

  // Update a comment
  updateComment = async (req, res, next) => {
    try {
      const { commentId } = req.params;
      const content = req.body.content;

      // Check if comment exists
      const existingComment = await CommentService.getCommentById(commentId);
      if (!existingComment) {
        if (req.files && req.files.length > 0) {
          await this.cleanupFiles(req.files);
        }
        return res.status(404).json({ 
          success: false,
          message: 'Comment not found' 
        });
      }

      // Process new uploaded files if any
      const newImageUrls = req.files?.map(file => ({
        url: `/uploads/comments/${file.filename}`,
        originalName: file.originalname,
        size: file.size,
        mimetype: file.mimetype
      })) || [];

      const updatedComment = await CommentService.updateComment(
        commentId, 
        content?.trim(), 
        newImageUrls
      );
      
      return res.status(200).json({
        success: true,
        message: "Comment updated successfully",
        data: updatedComment
      });
    } catch (error) {
      if (req.files && req.files.length > 0) {
        await this.cleanupFiles(req.files);
      }
      next(error);
    }
  };

  // Delete a comment
  deleteComment = async (req, res, next) => {
    try {
      const { commentId } = req.params;
      
      // Get comment with images before deletion
      const comment = await CommentService.getCommentById(commentId);
      if (!comment) {
        return res.status(404).json({ 
          success: false,
          message: 'Comment not found' 
        });
      }

      // Delete associated image files
      if (comment.images && comment.images.length > 0) {
        await this.cleanupImageFiles(comment.images);
      }

      await CommentService.deleteComment(commentId);
      
      return res.status(200).json({ 
        success: true,
        message: 'Comment successfully deleted' 
      });
    } catch (error) {
      next(error);
    }
  };

  // Add images to an existing comment
  addImagesToComment = async (req, res, next) => {
    try {
      const { commentId } = req.params;

      // Check if comment exists
      const existingComment = await CommentService.getCommentById(commentId);
      if (!existingComment) {
        if (req.files && req.files.length > 0) {
          await this.cleanupFiles(req.files);
        }
        return res.status(404).json({ 
          success: false,
          message: 'Comment not found' 
        });
      }

      if (!req.files || req.files.length === 0) {
        return res.status(400).json({ 
          success: false,
          message: 'No images provided' 
        });
      }

      // Process uploaded files
      const imageUrls = req.files.map(file => ({
        url: `/uploads/comments/${file.filename}`,
        originalName: file.originalname,
        size: file.size,
        mimetype: file.mimetype
      }));

      const updatedComment = await CommentService.addImagesToComment(commentId, imageUrls);

      return res.status(200).json({
        success: true,
        message: "Images added successfully",
        data: updatedComment
      });

    } catch (error) {
      if (req.files && req.files.length > 0) {
        await this.cleanupFiles(req.files);
      }
      next(error);
    }
  };

  // Delete an image from a comment
  deleteImageFromComment = async (req, res, next) => {
    try {
      const { commentId, imageId } = req.params;

      // Get the image before deletion to clean up file
      const image = await CommentService.getImageById(imageId);
      if (!image || image.commentId !== commentId) {
        return res.status(404).json({ 
          success: false,
          message: 'Image not found' 
        });
      }

      await CommentService.deleteImageFromComment(imageId);

      // Clean up physical file
      await this.cleanupImageFiles([image]);

      return res.status(200).json({ 
        success: true,
        message: 'Image deleted successfully' 
      });
    } catch (error) {
      next(error);
    }
  };

  // Helper method to clean up uploaded files
  cleanupFiles = async (files) => {
    try {
      await Promise.all(files.map(async (file) => {
        try {
          await fs.unlink(file.path);
        } catch (error) {
          console.error(`Error deleting file ${file.path}:`, error);
        }
      }));
    } catch (error) {
      console.error('Error cleaning up files:', error);
    }
  };

  // Helper method to clean up image files by image records
  cleanupImageFiles = async (images) => {
    try {
      await Promise.all(images.map(async (image) => {
        try {
          // Convert URL to file path
          const filePath = path.join('uploads/comments', path.basename(image.url));
          await fs.unlink(filePath);
        } catch (error) {
          console.error(`Error deleting image file ${image.url}:`, error);
        }
      }));
    } catch (error) {
      console.error('Error cleaning up image files:', error);
    }
  };
}

module.exports = new CommentController();