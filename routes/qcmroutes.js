const express = require('express');
const {QCMController} = require('../controllers'); // Ensure the path is correct
const {authHandler, subHandler, imagesHandler} = require('../middelwars')
const QCMRouter = express.Router();

// Routes for QCM management
QCMRouter.route('/')
  // .all(authHandler,subHandler)
  .get(QCMController.getAllQCMs) // Get all QCMs
  .post(QCMController.createQCM); // Create a new QCM

QCMRouter.route('/:id')
  // .all(authHandler,subHandler)
  .get(QCMController.getQCMById) // Get a QCM by ID
  .put(QCMController.updateQCM) // Update a QCM
  .delete(QCMController.deleteQCM); // Delete a QCM

QCMRouter.get('/by-cours',authHandler,subHandler, QCMController.getQCMsByCours); // Get QCMs by cours
QCMRouter.post('/get/countByCours',subHandler,authHandler, QCMController.countQCMsByCours);

QCMRouter.get('/get-all/request/deletion',QCMController.getAllDeletionRequest)

// **NEW UNIFIED ROUTE** - Add this line
QCMRouter.post('/deletion-requests', QCMController.createDeletionRequest);

// Worker routes (keep these for backward compatibility)
QCMRouter.post(
  '/request-deletion', 
  QCMController.requestDeletion
);
QCMRouter.post(
  '/request-edit', 
  QCMController.requestEdit
);

// Admin/Moderator routes
QCMRouter.put(
  '/deletion-requests/:id/approve', 
  QCMController.approveDeletion
);
QCMRouter.put(
  '/deletion-requests/:id/reject', 
  QCMController.rejectDeletion
);

module.exports = QCMRouter;