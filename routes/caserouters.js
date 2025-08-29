const Router = require("express").Router;
const { CassesControllers } = require("../controllers");


// Router Definition
const CassesRouter = Router();

// Casses Routes
// Base routes for all casses and creating a new casses
CassesRouter.route("/")
    .get(CassesControllers.getAllCasses) // Get all casses
    .post(CassesControllers.createCasses); // Create a new casses

// Routes for getting casses by course ID
CassesRouter.route("/course/:course_id")
    .get(CassesControllers.getCassesByCourseId); // Get all casses for a specific course

// Routes for getting casses by module ID
CassesRouter.route("/module/:module_id")
    .get(CassesControllers.getCassesByModuleId); // Get all casses for a specific module

// Routes for specific casses actions by casses ID
CassesRouter.route("/:casses_id")
    .get(CassesControllers.getCassesById) // Get a single casses by ID
    .put(CassesControllers.updateCasses) // Update a casses
    .delete(CassesControllers.deleteCasses); // Delete a casses

// Routes for managing QCM relationships
CassesRouter.route("/:casses_id/qcms")
    .post(CassesControllers.addQcmToCasses); // Add a QCM to casses

CassesRouter.route("/:casses_id/qcms/:qcm_id")
    .delete(CassesControllers.removeQcmFromCasses); // Remove a QCM from casses

// Export the Casses Router
module.exports = CassesRouter;