const { EditRequestService, QCMService } = require('../services');

class EditRequestController {
  async createEditRequest(req, res, next) {
    try {
      const { qcmId, changes, reason } = req.body;
      const requesterId = req.user.id;

      const editRequest = await EditRequestService.createEditRequest(
        requesterId,
        qcmId,
        changes,
        reason
      );

      res.status(201).json(editRequest);
    } catch (error) {
      next(error);
    }
  }

  async getEditRequest(req, res, next) {
    try {
      const { id } = req.params;
      const editRequest = await EditRequestService.getEditRequestById(id);

      if (!editRequest) {
        return res.status(404).json({ message: 'Edit request not found' });
      }

      res.json(editRequest);
    } catch (error) {
      next(error);
    }
  }

  async getAllEditRequests(req, res, next) {
    try {
      const { status } = req.query;
      const editRequests = await EditRequestService.getAllEditRequests(status);
      res.json(editRequests);
    } catch (error) {
      next(error);
    }
  }

  async approveEditRequest(req, res, next) {
    try {
      const { id } = req.params;
      const { response,adminId } = req.body;
      


      const updatedQCM = await QCMService.approveAndApplyEdit(
        id,
        adminId,
        response
      );

      res.json({
        message: 'Edit request approved and changes applied',
        qcm: updatedQCM,
      });
    } catch (error) {
      next(error);
    }
  }

  async rejectEditRequest(req, res, next) {
    try {
      const { id } = req.params;
      const { response,adminId } = req.body;
      

      const editRequest = await QCMService.rejectEditRequest(
        id,
        adminId,
        response
      );

      res.json({
        message: 'Edit request rejected',
        editRequest,
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new EditRequestController();