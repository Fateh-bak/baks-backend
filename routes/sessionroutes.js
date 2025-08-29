const express = require('express');
const { SessionController } = require('../controllers'); // Ensure this path matches your project structure
const {authHandler, subHandler, adminHandler} = require('../middelwars')

const SessionRouter = express.Router();

// Route for creating a new session with QCMs based on provided cours
SessionRouter.post('/', subHandler, SessionController.createSessionWithQCMs);

// Route for getting all sessions for a specific user by userId
SessionRouter.post('/user/:userId', subHandler, SessionController.getsessionpages);
SessionRouter.get('/user/count/:userId', subHandler, SessionController.getsessioncount);


// Route for getting a specific session by its ID
SessionRouter.get('/:sessionId', subHandler, SessionController.getSessionById);
// updateqcmindex :
SessionRouter.put('/updateindex/:sessionId', subHandler, SessionController.updatesessionindex)
// Route for adding a specific QCM to a session
SessionRouter.post('/addQCM', subHandler, SessionController.addQCMToSession);

// Route for getting a specific QCMOnSession
SessionRouter.get('/:sessionId/qcm/:qcmId', subHandler, SessionController.getSpecificQCMOnSession);

// Route for updating the state or response of a QCM in a session
SessionRouter.put('/:sessionId/qcm/:qcmId', subHandler, SessionController.updateQCMOnSession);

// Route for removing a QCM from a session
SessionRouter.delete('/:sessionId/qcm/:qcmId', subHandler, SessionController.removeQCMFromSession);

// Route for removing a session :
SessionRouter.delete('/:sessionId/', subHandler, SessionController.removesession);
SessionRouter.post('/deletemultiple', subHandler, SessionController.removesession);
//  dashboard 
SessionRouter.get("/dashboard/:userId", subHandler, SessionController.getdashboarddata )

SessionRouter.get('/debug-session/debug-session', (req, res) => {
  res.json({
    sessionID: req.sessionID,
    session: req.session,
    cookies: req.headers.cookie
  });
});


module.exports = SessionRouter;
