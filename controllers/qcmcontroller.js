const { QCMService } = require('../services'); // Adjust the path as necessary

class QCMController {
  // ====================== CRUD Operations ======================
// Add this method to your QCMController class

async createDeletionRequest(req, res, next) {
  try {
    const { type, targetId, reason } = req.body;
    const requesterId = req.user?.id || req.body.requesterId; // Get from auth middleware or body
    console.log(type, targetId, reason, requesterId)
    if (!type || !targetId || !reason || !requesterId) {
      return res.status(400).json({ 
        message: 'Missing required fields: type, targetId, reason, requesterId' 
      });
    }

    // Validate type
    if (!['QCM', 'CASE'].includes(type)) {
      return res.status(400).json({ 
        message: 'Invalid type. Must be QCM or CASE' 
      });
    }

    let deletionRequest;
    
    if (type === 'QCM') {
      deletionRequest = await QCMService.requestQCMDeletion(requesterId, targetId, reason);
    } else if (type === 'CASE') {
      // You'll need to implement this in your service
      deletionRequest = await QCMService.requestCaseDeletion(requesterId, targetId, reason);
    }

    res.status(201).json({
      success: true,
      data: deletionRequest,
      message: `${type} deletion request created successfully`
    });
    
  } catch (error) {
    console.error('Create deletion request error:', error);
    next(error);
  }
}
  // Create a new QCM or Casses with QCMs
  createQCM = async (req, res, next) => {
    try {
      const { isCase, ...qcmData } = req.body;

      let result;
      if (isCase) {
        // Create a Casses with linked QCMs
        result = await QCMService.createCaseWithQCMs(qcmData);
      } else {
          console.log(qcmData)
        result = await QCMService.createQCM(qcmData);
      }

      res.status(201).json(result);
    } catch (error) {
      next(error);
    }
  };

  // Get all QCMs
  getAllQCMs = async (req, res, next) => {
    try {
      const qcms = await QCMService.getAllQCMs();
      res.json(qcms);
    } catch (error) {
      next(error);
    }
  };

  // Get QCM by ID
  getQCMById = async (req, res, next) => {
    try {
      const { id } = req.params;
      const { sessionId } = req?.body;
      const qcm = await QCMService.getQCMById(id, sessionId);

      if (!qcm) {
        return res.status(404).json({ message: 'QCM not found' });
      }

      res.json(qcm);
    } catch (error) {
      next(error);
    }
  };

  // Update a QCM
  updateQCM = async (req, res, next) => {
    try {
      const { id } = req.params;
      const qcmData = req.body;
      console.log(qcmData)
      const updatedQCM = await QCMService.updateQCM(id, qcmData);
      res.json(updatedQCM);
    } catch (error) {
      next(error);
    }
  };

  // Delete a QCM
  deleteQCM = async (req, res, next) => {
    try {
      const { id } = req.params;
      await QCMService.deleteQCM(id);
      res.status(200).json({ message: 'QCM successfully deleted' });
    } catch (error) {
      next(error);
    }
  };

  // ====================== Filtering and Counting ======================

  getQCMsByCours = async (req, res, next) => {
    try {
      const cours = req.query.cours;

      if (!cours) {
        return res.status(400).json({ message: "Please provide 'cours' query parameters" });
      }

      const coursArray = typeof cours === 'string' ? [cours] : cours;
      const qcms = await QCMService.getQCMsByCours(coursArray);
      res.json(qcms);
    } catch (error) {
      next(error);
    }
  };

  countQCMsByCours = async (req, res, next) => {
    try {
      let { cours, inf, sup, source } = req.body;

      if (!cours || cours.length === 0) {
        return res.status(400).json({ message: "Please provide a non-empty list of cours." });
      }
      cours = cours.map(item => item.id);
      const count = await QCMService.countQCMsByCours({ cours, inf, sup, source });
      res.json({ success: true, count });
    } catch (error) {
      next(error);
    }
  };

  async requestDeletion(req, res, next) {
    try {
      const { qcmId, requesterId, reason } = req.body;
      const deletionRequest = await QCMService.requestQCMDeletion(requesterId, qcmId, reason);
      res.status(201).json(deletionRequest);
    } catch (error) {
      next(error);
    }
  }

  async requestEdit(req, res, next) {
    try {
      const { id, changes, requesterId, requestReason } = req.body;
      const editRequest = await QCMService.requestQCMEdit(requesterId, id, changes, requestReason);
      res.status(201).json(editRequest);
    } catch (error) {
      next(error);
    }
  }

  async approveDeletion(req, res, next) {
    try {
      const { id } = req.params;
      const { response, adminId } = req.body;
      await QCMService.approveDeletionRequest(id, adminId, response);
      res.json({ message: 'Deletion request approved and QCM deleted' });
    } catch (error) {
      next(error);
    }
  }

  async rejectDeletion(req, res, next) {
    try {
      const { id } = req.params;
      const { response, adminId } = req.body;
      const deletionRequest = await QCMService.rejectDeletionRequest(id, adminId, response);
      res.json({ message: 'Deletion request rejected', deletionRequest });
    } catch (error) {
      next(error);
    }
  }

  async getAllDeletionRequest(req, res, next) {
    try {
      const allRequestAllDeletion = await QCMService.getAllDeletionRequest();
      res.status(200).json(allRequestAllDeletion);
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new QCMController();
