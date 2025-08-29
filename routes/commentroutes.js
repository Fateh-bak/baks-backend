const Router = require("express").Router;
const { CommentController } = require('../controllers');

const imagesHandler = require('../middelwars/imagesHandler'); // Updated import
const CommentRouter = Router();

// Create a new comment with images
CommentRouter.post('/:qcmId/comments', 
  imagesHandler.multiple('images', 10), // Handle up to 10 images
  imagesHandler.errorHandler, // Handle multer errors
  CommentController.createComment
);

CommentRouter.get("/",CommentController.getAllComments)

// Get all comments for a QCM
CommentRouter.get('/:qcmId/comments', CommentController.getCommentsByQCMId);

// Get a comment by its ID
CommentRouter.get('/comment/:commentId', CommentController.getCommentById);

// Update a comment (with optional new images)
CommentRouter.put('/comment/:commentId', 
  imagesHandler.multiple('images', 10),
  imagesHandler.errorHandler,
  CommentController.updateComment
);

// Delete a comment
CommentRouter.delete('/comment/:commentId', CommentController.deleteComment);

// Add images to an existing comment
CommentRouter.post('/comment/:commentId/images', 
  imagesHandler.multiple('images', 10),
  imagesHandler.errorHandler,
  CommentController.addImagesToComment
);

// Delete an image from a comment
CommentRouter.delete('/comment/:commentId/images/:imageId', CommentController.deleteImageFromComment);

// Get all comments (admin endpoint)
CommentRouter.route('/').get(CommentController.getAllComments);

module.exports = CommentRouter;