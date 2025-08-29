const express = require("express");
const {ModuleController} = require("../controllers");

const ModuleRouter = express.Router();

// Routes for modules
ModuleRouter.route("/")
  .get(ModuleController.getAllModules) // Get all modules
  .post(ModuleController.createModule); // Create a new module

ModuleRouter.route("/:moduleId")
  .get(ModuleController.getModuleById) // Get a module by ID
  .put(ModuleController.updateModule) // Update a module
  .delete(ModuleController.deleteModule); // Delete a module


ModuleRouter.get("/get-modules/everything",ModuleController.getAllEverything)  

module.exports = ModuleRouter;