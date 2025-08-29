const express = require('express');
const { EditRequestController } = require('../controllers');


const EditRequestRouter = express.Router();

// Worker routes
EditRequestRouter.post(
  '/',

  EditRequestController.createEditRequest
);

// Admin/Moderator routes
EditRequestRouter.get(
  '/',

  EditRequestController.getAllEditRequests
);

EditRequestRouter.get(
  '/:id',

  EditRequestController.getEditRequest
);

EditRequestRouter.put(
  '/:id/approve',

  EditRequestController.approveEditRequest
);

EditRequestRouter.put(
  '/:id/reject',

  EditRequestController.rejectEditRequest
);

module.exports = EditRequestRouter;