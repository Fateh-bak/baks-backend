const { CatalogueServices } = require("../services");

class CatalogueControllers {
    // Get all catalogues
    getAllCatalogues = async (req, res, next) => {
        try {
            const catalogues = await CatalogueServices.getAllCatalogues();
            return res.status(200).json({ success: true, catalogues });
        } catch (err) {
            next(err);
        }
    };

    // Get a catalogue by ID
    getCatalogueById = async (req, res, next) => {
        try {
            const { catalogue_id } = req.params; // Assuming ID is passed through URL parameters
            const catalogue = await CatalogueServices.getCatalogueById(catalogue_id);
            if (!catalogue) {
                return res.status(404).json({ success: false, message: 'Catalogue not found' });
            }
            return res.status(200).json({ success: true, catalogue });
        } catch (err) {
            next(err);
        }
    };

    // Updated Create a new catalogue method to handle multiple modules
    createCatalogue = async (req, res, next) => {
        try {
            let { catalogueData, moduleIds } = req.body; // Assuming you're passing both catalogue data and an array of module IDs
            catalogueData.price = parseInt(catalogueData?.price)
            // Call the service method with both catalogue data and module IDs
            let createdCatalogue = await CatalogueServices.createCatalogue(catalogueData, moduleIds);
            return res.status(201).json({ success: true, created: createdCatalogue });
        } catch (err) {
            next(err);
        }
    };

    // Updated Update catalogue method to handle both catalogue data and module IDs
    updateCatalogue = async (req, res, next) => {
        try {
            const { catalogue_id } = req.params;
            
            // Check if the request body has the structure from frontend
            // Frontend sends: updateplan(selectedPlan.id, catalogue, selectedModules)
            // This means req.body will be an array: [catalogue, selectedModules]
            let catalogueData, moduleIds;
            
            if (Array.isArray(req.body) && req.body.length === 2) {
                // Frontend sends as array: [catalogueData, moduleIds]
                [catalogueData, moduleIds] = req.body;
            } else {
                // Fallback for other request formats
                catalogueData = req.body.catalogueData || req.body;
                moduleIds = req.body.moduleIds || [];
            }
            
            
            // Convert price to integer if it exists
            if (catalogueData.price) {
                catalogueData.price = parseInt(catalogueData.price);
            }
            
            const updatedCatalogue = await CatalogueServices.updateCatalogueWithModules(
                catalogue_id, 
                catalogueData, 
                moduleIds
            );
            
            return res.status(200).json({ success: true, updated: updatedCatalogue });
        } catch (err) {
            next(err);
        }
    };

    // Delete a catalogue
    deleteCatalogue = async (req, res, next) => {
        try {
            const { catalogue_id } = req.params;
            const deletedCatalogue = await CatalogueServices.updateCatalogue(catalogue_id, { hidden: true });
            return res.status(200).json({ success: true, deleted: deletedCatalogue });
        } catch (err) {
            next(err);
        }
    };
}

module.exports = new CatalogueControllers();