const {ModuleServices} = require("../services");

class ModuleController {
  // Create a new module
  createModule = async (req, res, next) => {
    try {
      const moduleData = req.body;
      const module = await ModuleServices.createModule(moduleData);
      res.status(200).json({ success: true, module });
    } catch (err) {
      next(err);
    }
  };

  // Get all modules
  getAllModules = async (req, res, next) => {
    try {
      const modules = await ModuleServices.getAllModules();
      res.status(200).json({ success: true, modules });
    } catch (err) {
      next(err);
    }
  };

    getAllEverything = async (req, res, next) => {
    try {
      const modules = await ModuleServices.getAllEverything();
      res.status(200).json({ success: true, modules });
    } catch (err) {
      next(err);
    }
  };

  

  // Get a module by ID
  getModuleById = async (req, res, next) => {
    try {
      const { moduleId } = req.params;
      const module = await ModuleServices.getModuleById(moduleId);
      if (!module) {
        return res.status(404).json({ success: false, message: "Module not found" });
      }
      res.status(200).json({ success: true, module });
    } catch (err) {
      next(err);
    }
  };

  // Update a module
  updateModule = async (req, res, next) => {
    try {
      const { moduleId } = req.params;
      const moduleData = req.body;
      const updatedModule = await ModuleServices.updateModule(moduleId, moduleData);
      res.status(200).json({ success: true, updatedModule });
    } catch (err) {
      next(err);
    }
  };

  // Delete a module
  deleteModule = async (req, res, next) => {
    try {
      const { moduleId } = req.params;
      await ModuleServices.deleteModule(moduleId);
      res.status(200).json({ success: true, message: "Module successfully deleted" });
    } catch (err) {
      next(err);
    }
  };

  // Optional: Get all modules for a specific catalogue
  getModulesByCatalogueId = async (req, res, next) => {
    try {
      const { catalogueId } = req.params;
      const modules = await ModuleServices.getModulesByCatalogueId(catalogueId);
      res.status(200).json({ success: true, modules });
    } catch (err) {
      next(err);
    }
  };
}

module.exports = new ModuleController();
