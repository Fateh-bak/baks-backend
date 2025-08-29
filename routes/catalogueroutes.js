const Router = require("express").Router;
const { CatalogueControllers }= require("../controllers");
const { authHandler } = require("../middelwars");

// Router Definition
const CatalogueRouter = Router();

// Catalogue Routes
// Base routes for all catalogues and creating a new catalogue
CatalogueRouter.route("/")
  
  .get(CatalogueControllers.getAllCatalogues) // Get all catalogues
  .post(CatalogueControllers.createCatalogue); // Create a new catalogue

// Routes for specific catalogue actions by catalogue ID
CatalogueRouter.route("/:catalogue_id")
  
  .get(CatalogueControllers.getCatalogueById)
  .put(CatalogueControllers.updateCatalogue)
  .delete(CatalogueControllers.deleteCatalogue) // Get a single catalogue by ID

// Export the Catalogue Router
module.exports = CatalogueRouter;
