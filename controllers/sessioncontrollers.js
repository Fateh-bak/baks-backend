const { SessionService, QCMService } = require("../services"); // Adjust the path as necessary
const sessionservices = require("../services/sessionservices");
class SessionController {
  // Create a new session
  // In SessionController
  createSessionWithQCMs = async (req, res, next) => {
    try {
      let {
        userId,
        cours,
        sup,
        inf,
        source,
        sessioname,
        qcmcount,
        modulesonsession,
      } = req.body;
      cours = cours.map(item => item.id)
      // Fetch QCMs matching the provided criteria
      let qcmIds = await QCMService.getQCMIdsByCoursAndYears({
        cours,
        sup,
        inf,
        source,
      });

      if (qcmIds.length === 0) {
        return res
          .status(404)
          .json({ message: "No QCMs found matching the provided criteria." });
      }
      // Create the session and associate the fetched QCMs
      const session = await SessionService.createSessionWithQCMs(
        userId,
        qcmIds,
        sessioname,
        qcmcount,
        modulesonsession
      );
      res.status(201).json({ success: true, session });
    } catch (error) {
      next(error);
    }
  };

  // Get all sessions for a user
  getAllSessionsByUserId = async (req, res, next) => {
    try {
      const { userId } = req.params; // Assuming userId is passed as a URL parameter
      const sessions = await SessionService.getAllSessionsByUserId(userId);
      res.json(sessions);
    } catch (error) {
      next(error);
    }
  };

  // Get a specific session by its ID
  getSessionById = async (req, res, next) => {
    try {
      const { sessionId } = req.params;
      const session = await SessionService.getSessionById(sessionId);
      if (!session) {
        return res.status(404).json({ message: "Session not found" });
      }
      res.json(session);
    } catch (error) {
      next(error);
    }
  };

  // Add a QCM to a session
  addQCMToSession = async (req, res, next) => {
    try {
      const { sessionId, qcmId, state } = req.body; // Assuming these are passed in the request body
      const qcmOnSession = await SessionService.addQCMToSession(
        sessionId,
        qcmId,
        state
      );
      res.status(201).json(qcmOnSession);
    } catch (error) {
      next(error);
    }
  };

  // Get a specific QCMOnSession with sessionId and qcmId
  getSpecificQCMOnSession = async (req, res, next) => {
    try {
      const { sessionId, qcmId } = req.params; // Assuming sessionId and qcmId are passed as URL parameters
      const qcmOnSession = await SessionService.getSpecificQCMOnSession(
        sessionId,
        qcmId
      );
      if (!qcmOnSession) {
        return res.status(404).json({ message: "QCMOnSession not found" });
      }
      res.json(qcmOnSession);
    } catch (error) {
      next(error);
    }
  };

updateQCMOnSession = async (req, res, next) => {
  try {
    const { sessionId, qcmId } = req.params;
    const { closed, userResponse,isCorrect } = req.body;


    const updatedQCMOnSession = await SessionService.updateQCMOnSession(
      sessionId,
      qcmId,
      { closed, userResponse, isCorrect }
    );

    res.json({ success: true, ...updatedQCMOnSession });
  } catch (error) {
    console.error(error.message);
    next(error);
  }
};

  getdashboarddata = async (req, res, next) => {
    try {
      const { userId } = req.params;
      const dashboarddata = await sessionservices.getAllSessionsByUserId(
        userId
      );
      if (dashboarddata) {
        let { abonnement, sessions } = dashboarddata;
        return res
          .status(200)
          .json({
            success: true,
            dashboarddata: { abonnement: abonnement, sessions: sessions },
          });
      }
      return res
        .status(404)
        .json({ success: false, message: "Empty sessions" });
    } catch (err) {
      next(err);
    }
  };
  updatesessionindex = async (req, res, next) => {
    try {
      const { sessionId } = req.params;
      const { current_index } = req.body;
      const updatedindex = await SessionService.updatesessionindex(sessionId, {
        current_index: current_index,
      });

      res.json({ success: true, current_index: updatedindex?.current_index });
    } catch (err) {
      next(err);
    }
  };

  // Remove a QCM from a session
  removeQCMFromSession = async (req, res, next) => {
    try {
      const { sessionId, qcmId } = req.params;
      await SessionService.removeQCMFromSession(sessionId, qcmId);
      res
        .status(200)
        .json({ message: "QCM removed from session successfully" });
    } catch (error) {
      next(error);
    }
  };
  // Remove a session
  removesession = async (req, res, next) => {
    try {
      const { sessionId } = req.params;
      const sessionIds = req.body;

      if (sessionId) {
         await SessionService.deletesession(sessionId);
        res
          .status(200)
          .json({
            success: true,
            message: "Session removed from session successfully",
          });
      } else if (sessionIds) {
        SessionService.deletesessions(Object.values(sessionIds));
        return res
          .status(200)
          .json({
            success: true,
            message: "Sessions removed from session successfully",
          });
      } else {
        return next();
      }
    } catch (error) {
      next(error);
    }
  };
  getsessioncount = async (req, res, next) => {
    const { userId } = req.params;
    try {
      const count = await SessionService.getAllSessionsCountByUserId(userId);
      res.json({ success: true, count });
    } catch (error) {
      res.status(500).json({ error: "Internal server error" });
    }
  };
  getsessionpages = async (req, res, next) => {
    const page = parseInt(req.body?.page) || 1;
    const pageSize = parseInt(req.body?.pageSize) || 10;
    const filter = req.body?.filter;
    const { userId } = req.params;
    try {
      const { sessions, totalCount, totalPages } =
        await SessionService.getsessionspages(page, pageSize, userId, filter);
      res.json({
        success: true,
        sessions,
        totalCount,
        totalPages,
        currentPage: page,
        pageSize,
      });
    } catch (error) {
      res.status(500).json({ error: "Internal server error" });
    }
  };
}

module.exports = new SessionController();
