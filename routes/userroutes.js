// Imports
const Router = require("express").Router;
const {UserController} = require("../controllers");
const {authHandler,isConnected} = require('../middelwars');

// Router Definition
const UserRouter = Router();

// User Routes
// Base routes for all users and creating a new user
UserRouter.route("/")
  .get(UserController.getAllUsers)
  .post(UserController.createUser); // Create a new user

// Routes for specific user actions by user ID
UserRouter.route("/:user_id")
  // .all(authHandler)
  .get(UserController.getUser) // Get a single user by ID
  .put(UserController.updateUserInfo) // Update user info (commented out for clarity)
  .delete(UserController.deleteUser); // Delete a user

// Authentication Routes
UserRouter.post("/login", UserController.login); // User login
// UserRouter.get("/isauth", authCheck, UserController.isAuth); // Check if user is authenticated
UserRouter.post("/logout", UserController.logout); // User logout
UserRouter.post("/resetpassword", UserController.sendPasswordResetToken)
UserRouter.put("/updatepassword", UserController.resetPassword)

UserRouter.put("/:id/activate",UserController.activateuser)
UserRouter.put("/:id/deactivate",UserController.deactivateuser)
UserRouter.get("/isconnected", isConnected)
// Optional/Commented-out Routes
// UserRouter.route("/confirm/:token?")
//   .get(UserController.activate) // Activate user account
//   .post(UserController.activate); // Post activation (both methods are handled the same way)

// Export the User Router
module.exports = UserRouter;


