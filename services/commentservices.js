const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

class CommentService {
  // Create a new comment with images
  createComment = async (qcmId, userId, content, imageUrls = []) => {
    try {
      return await prisma.comment.create({
        data: {
          content,
          userId,
          qcmId,
          // Create related images in the same operation
          images: {
            create: imageUrls.map(img => ({
              url: img.url,
              qcmId: qcmId // Propagate the QCM ID to images
            }))
          }
        },
        // Include the created images and user info in the return value
        include: {
          images: true,
          user: {
            select: {
              id: true,
              username: true,
              email: true,
            },
          },
        }
      });
    } catch (error) {
      console.error('Error creating comment:', error);
      throw new Error('Failed to create comment');
    }
  };

  // Get all comments for a specific QCM with pagination
  getCommentsByQCMId = async (qcmId, options = {}) => {
    try {
      const { page = 1, limit = 10 } = options;
      const skip = (page - 1) * limit;

      const [comments, total] = await Promise.all([
        prisma.comment.findMany({
          where: { qcmId },
          include: {
            images: {
              orderBy: {
                createdAt: 'asc'
              }
            },
            user: {
              select: {
                id: true,
                username: true,
                email: true,
              },
            },
          },
          orderBy: {
            createdAt: 'desc'
          },
          skip,
          take: limit,
        }),
        prisma.comment.count({
          where: { qcmId }
        })
      ]);

      return {
        comments,
        pagination: {
          current: page,
          total: Math.ceil(total / limit),
          count: total,
          limit
        }
      };
    } catch (error) {
      console.error('Error fetching comments by QCM ID:', error);
      throw new Error('Failed to fetch comments');
    }
  };

  // Get a comment by its ID
  getCommentById = async (commentId) => {
    try {
      return await prisma.comment.findUnique({
        where: { id: commentId },
        include: {
          images: {
            orderBy: {
              createdAt: 'asc'
            }
          },
          user: {
            select: {
              id: true,
              username: true,
              email: true,
            },
          },
        },
      });
    } catch (error) {
      console.error('Error fetching comment by ID:', error);
      throw new Error('Failed to fetch comment');
    }
  };

  // Update a comment and optionally add new images
  updateComment = async (commentId, content, newImageUrls = []) => {
    try {
      const updateData = {};
      
      // Only update content if provided
      if (content !== undefined && content !== null) {
        updateData.content = content;
      }

      // Add new images if provided
      if (newImageUrls.length > 0) {
        updateData.images = {
          create: newImageUrls.map(async img => ({
            url: img.url,
            qcmId: await this.getQcmIdByCommentId(commentId)
          }))
        };
      }

      return await prisma.comment.update({
        where: { id: commentId },
        data: updateData,
        include: {
          images: {
            orderBy: {
              createdAt: 'asc'
            }
          },
          user: {
            select: {
              id: true,
              username: true,
              email: true,
            },
          },
        },
      });
    } catch (error) {
      console.error('Error updating comment:', error);
      throw new Error('Failed to update comment');
    }
  };

  // Delete a comment and all associated images
  deleteComment = async (commentId) => {
    try {
      // First delete all associated images
      await prisma.image.deleteMany({
        where: { commentId }
      });

      // Then delete the comment
      return await prisma.comment.delete({
        where: { id: commentId },
      });
    } catch (error) {
      console.error('Error deleting comment:', error);
      throw new Error('Failed to delete comment');
    }
  };

  // Add images to an existing comment
  addImagesToComment = async (commentId, imageUrls) => {
    try {
      const qcmId = await this.getQcmIdByCommentId(commentId);
      
      // Create new images for the comment
      await prisma.image.createMany({
        data: imageUrls.map(img => ({
          url: img.url,
          commentId,
          qcmId
        }))
      });

      // Return the updated comment with all images
      return await this.getCommentById(commentId);
    } catch (error) {
      console.error('Error adding images to comment:', error);
      throw new Error('Failed to add images to comment');
    }
  };

  // Delete a specific image from a comment
  deleteImageFromComment = async (imageId) => {
    try {
      return await prisma.image.delete({
        where: { id: imageId }
      });
    } catch (error) {
      console.error('Error deleting image from comment:', error);
      throw new Error('Failed to delete image');
    }
  };

  // Get an image by its ID
  getImageById = async (imageId) => {
    try {
      return await prisma.image.findUnique({
        where: { id: imageId }
      });
    } catch (error) {
      console.error('Error fetching image by ID:', error);
      throw new Error('Failed to fetch image');
    }
  };

  // Get all comments (admin function)
  getAllComments = async (options = {}) => {
    try {
      const { page = 1, limit = 50 } = options;
      const skip = (page - 1) * limit;

      return await prisma.comment.findMany({
        include: {
          images: {
            orderBy: {
              createdAt: 'asc'
            }
          },
          user: {
            select: {
              id: true,
              username: true,
              email: true,
            },
          },
          qcm: {
            select: {
              id: true,
              qcm_question: true,
              mtitle: true,
            },
          },
        },
        orderBy: {
          createdAt: 'desc'
        },
        skip,
        take: limit,
      });
    } catch (error) {
      console.error('Error fetching all comments:', error);
      throw new Error('Failed to fetch comments');
    }
  };

  // Get comments by user ID
  getCommentsByUserId = async (userId, options = {}) => {
    try {
      const { page = 1, limit = 10 } = options;
      const skip = (page - 1) * limit;

      return await prisma.comment.findMany({
        where: { userId },
        include: {
          images: {
            orderBy: {
              createdAt: 'asc'
            }
          },
          qcm: {
            select: {
              id: true,
              qcm_question: true,
              mtitle: true,
            },
          },
        },
        orderBy: {
          createdAt: 'desc'
        },
        skip,
        take: limit,
      });
    } catch (error) {
      console.error('Error fetching comments by user ID:', error);
      throw new Error('Failed to fetch user comments');
    }
  };

  // Helper method to get QCM ID by comment ID
  getQcmIdByCommentId = async (commentId) => {
    try {
      const comment = await prisma.comment.findUnique({
        where: { id: commentId },
        select: { qcmId: true }
      });
      return comment?.qcmId;
    } catch (error) {
      console.error('Error fetching QCM ID by comment ID:', error);
      throw new Error('Failed to fetch QCM ID');
    }
  };

  // Get comment statistics
  getCommentStats = async () => {
    try {
      const [totalComments, totalImages, commentsThisMonth] = await Promise.all([
        prisma.comment.count(),
        prisma.image.count(),
        prisma.comment.count({
          where: {
            createdAt: {
              gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1)
            }
          }
        })
      ]);

      return {
        totalComments,
        totalImages,
        commentsThisMonth
      };
    } catch (error) {
      console.error('Error fetching comment statistics:', error);
      throw new Error('Failed to fetch comment statistics');
    }
  };
}

module.exports = new CommentService();