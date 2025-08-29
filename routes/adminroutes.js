// Imports
const express = require("express");
const {
  UserController,
  SessionController,
  QCMController,
  ModuleController,
  CatalogueControllers,
  AbonnementController,
} = require("../controllers");
const { adminHandler } = require("../middelwars");
const usercontrollers = require("../controllers/usercontrollers");

// Router Definition
const AdminRouter = express.Router();

// User Routes
// Base routes for all users and creating a new user
AdminRouter.route("/users/")
  .all(adminHandler)
  .get(UserController.getAllUsers) // Get all users
  .post(UserController.createUser); // Create a new user

// Routes for specific user actions by user ID
AdminRouter.route("/users/:user_id")
 
  .get(UserController.getUser) // Get a single user by ID
  .put(UserController.updateUserInfo) // Update user info (commented out for clarity)
  .delete(UserController.deleteUser); // Delete a user




  
AdminRouter.get(
  "/only/admins",
  adminHandler,
  usercontrollers.getAllAdmins
)


AdminRouter.get(
  "/only/workers",
  adminHandler,
  usercontrollers.getWorkers
)
// UserRouter.route("/confirm/:token?")
//   .get(UserController.activate) // Activate user account
//   .post(UserController.activate); // Post activation (both methods are handled the same way)

// Export the User Router

// sessions routes :
// Route for creating a new session with QCMs based on provided cours
AdminRouter.post(
  "/sessions/",
  adminHandler,
  SessionController.createSessionWithQCMs
);

// Route for getting all sessions for a specific user by userId
AdminRouter.post(
  "/sessions/user/:userId",
  adminHandler,
  SessionController.getsessionpages
);
AdminRouter.get(
  "/sessions/user/count/:userId",
  adminHandler,
  SessionController.getsessioncount
);

// Route for getting a specific session by its ID
AdminRouter.get(
  "/sessions/:sessionId",
  adminHandler,
  SessionController.getSessionById
);
// updateqcmindex :
AdminRouter.put(
  "/sessions/updateindex/:sessionId",
  adminHandler,
  SessionController.updatesessionindex
);
// Route for adding a specific QCM to a session
AdminRouter.post(
  "/sessions/addQCM",
  adminHandler,
  SessionController.addQCMToSession
);

// Route for getting a specific QCMOnSession
AdminRouter.get(
  "/sessions/:sessionId/qcm/:qcmId",
  adminHandler,
  SessionController.getSpecificQCMOnSession
);

// Route for updating the state or response of a QCM in a session
AdminRouter.put(
  "/sessions/:sessionId/qcm/:qcmId",
  adminHandler,
  SessionController.updateQCMOnSession
);

// Route for removing a QCM from a session
AdminRouter.delete(
  "/sessions/:sessionId/qcm/:qcmId",
  adminHandler,
  SessionController.removeQCMFromSession
);

// Route for removing a session :
AdminRouter.delete(
  "/sessions/:sessionId/",
  adminHandler,
  SessionController.removesession
);
AdminRouter.post(
  "/sessions/deletemultiple",
  adminHandler,
  SessionController.removesession
);
//  dashboard
AdminRouter.get(
  "/sessions/dashboard/:userId",
  adminHandler,
  SessionController.getdashboarddata
);

// qcmroutes

AdminRouter.route("/qcms/")
  .all(adminHandler)
  .get(QCMController.getAllQCMs) // Get all QCMs
  .post(QCMController.createQCM); // Create a new QCM

AdminRouter.route("/qcms/:id")
  .all(adminHandler)
  .post(QCMController.getQCMById) // Get a QCM by ID
  .put(QCMController.updateQCM) // Update a QCM
  .delete(QCMController.deleteQCM); // Delete a QCM

AdminRouter.get("/qcms/by-cours", adminHandler, QCMController.getQCMsByCours); // Get QCMs by cours
AdminRouter.post(
  "/qcms/get/countByCours",
  adminHandler,
  QCMController.countQCMsByCours
);

// modules routes

// Routes for modules
AdminRouter.route("/modules/")
  .get(ModuleController.getAllModules) // Get all modules
  .post(ModuleController.createModule); // Create a new module

AdminRouter.route("/modules/:moduleId")
  .get(ModuleController.getModuleById) // Get a module by ID
  .put(ModuleController.updateModule) // Update a module
  .delete(ModuleController.deleteModule); // Delete a module

// // Catalogue Routes
// Base routes for all catalogues and creating a new catalogue
AdminRouter.route("/cagalogues/")
  .all(adminHandler)
  .get(CatalogueControllers.getAllCatalogues) // Get all catalogues
  .post(CatalogueControllers.createCatalogue); // Create a new catalogue

// Routes for specific catalogue actions by catalogue ID
AdminRouter.route("/catalogues/:catalogue_id")
  .all(adminHandler)
  .get(CatalogueControllers.getCatalogueById) // Get a single catalogue by ID
  .put(CatalogueControllers.updateCatalogue) // Update catalogue info
  .delete(CatalogueControllers.deleteCatalogue); // Delete a catalogue

// abonnements

// Routes for abonnements
AdminRouter.route("/abonnements/")
  .all(adminHandler)
  .get(AbonnementController.getAllAbonnements) // Get all abonnements
  .post(AbonnementController.createAbonnement); // Create a new abonnement

AdminRouter.route("/abonnements/:abonnementId")
  .all(adminHandler)
  .get(AbonnementController.getAbonnementById) // Get an abonnement by ID
  .put(AbonnementController.updateAbonnement) // Update an abonnement
  .delete(AbonnementController.deleteAbonnement); // Delete an abonnement

AdminRouter.route("/abonnements/update/:abonnementId")
.all(adminHandler)
.put(
  AbonnementController.updateAbonnement
);

// Additional routes specific to abonnements
AdminRouter.route("/abonnements/user/:userId")
.all(adminHandler)
.get(
  AbonnementController.getAbonnementsByUserId
); // Get all abonnements for a user

AdminRouter.route("/abonnements/user/:userId/active")
.all(adminHandler)
.get(
  AbonnementController.getActiveAbonnementsByUserId
); // Get active abonnements for a user

module.exports = AdminRouter;
