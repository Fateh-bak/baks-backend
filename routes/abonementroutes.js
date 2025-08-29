const express = require("express");
const {AbonnementController} = require("../controllers");

const AbonnementRouter = express.Router();

// Routes for abonnements
AbonnementRouter.route("/")
  .get(AbonnementController.getAllAbonnements) // Get all abonnements
  .post(AbonnementController.createAbonnement); // Create a new abonnement

AbonnementRouter.route("/:abonnementId")
  .get(AbonnementController.getAbonnementById) // Get an abonnement by ID
  .put(AbonnementController.updateAbonnement) // Update an abonnement
  .delete(AbonnementController.deleteAbonnement); // Delete an abonnement

AbonnementRouter.route("/update/:abonnementId").put(AbonnementController.updateAbonnement)


// Additional routes specific to abonnements
AbonnementRouter.route("/user/:userId")
  .get(AbonnementController.getAbonnementsByUserId); // Get all abonnements for a user

AbonnementRouter.route("/user/:userId/active")
  .get(AbonnementController.getActiveAbonnementsByUserId); // Get active abonnements for a user

module.exports = AbonnementRouter;
