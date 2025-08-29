const { CassesServices } = require("../services");

class CassesControllers {
    // Get all casses
    getAllCasses = async (req, res, next) => {
        try {
            const casses = await CassesServices.getAllCasses();
            return res.status(200).json({ success: true, casses });
        } catch (err) {
            next(err);
        }
    };

    // Get a casses by ID
    getCassesById = async (req, res, next) => {
        try {
            const { casses_id } = req.params;
            const casses = await CassesServices.getCassesById(casses_id);
            if (!casses) {
                return res.status(404).json({ success: false, message: 'Casses not found' });
            }
            return res.status(200).json({ success: true, casses });
        } catch (err) {
            next(err);
        }
    };

    // Get casses by course ID
    getCassesByCourseId = async (req, res, next) => {
        try {
            const { course_id } = req.params;
            const casses = await CassesServices.getCassesByCourseId(course_id);
            return res.status(200).json({ success: true, casses });
        } catch (err) {
            next(err);
        }
    };

    // Get casses by module ID
    getCassesByModuleId = async (req, res, next) => {
        try {
            const { module_id } = req.params;
            const casses = await CassesServices.getCassesByModuleId(module_id);
            return res.status(200).json({ success: true, casses });
        } catch (err) {
            next(err);
        }
    };

    // Create a new casses
    createCasses = async (req, res, next) => {
        try {
            let { cassesData, qcmIds } = req.body;
            
            // Validate required fields
            if (!cassesData.courseId || !cassesData.moduleId) {
                return res.status(400).json({ 
                    success: false, 
                    message: 'courseId and moduleId are required' 
                });
            }
            
            // Call the service method with both casses data and QCM IDs
            const createdCasses = await CassesServices.createCasses(cassesData, qcmIds || []);
            return res.status(201).json({ success: true, created: createdCasses });
        } catch (err) {
            next(err);
        }
    };

    // Update casses method to handle both casses data and QCM IDs
    updateCasses = async (req, res, next) => {
        try {
            const { casses_id } = req.params;
            console.log("teboune",casses_id)
            
            // Check if the request body has the structure from frontend
            let cassesData, qcmIds;
            
            if (Array.isArray(req.body) && req.body.length === 2) {
                // Frontend sends as array: [cassesData, qcmIds]
                [cassesData, qcmIds] = req.body;
                console.log("teboune 2",cassesData,qcmIds)
            } else {
                // Fallback for other request formats
                cassesData = req.body.cassesData || req.body;
                qcmIds = req.body.qcmIds || [];
            }
            
            let updatedCasses;
            
            // If qcmIds are provided, use the method that handles QCM relationships
            if (qcmIds && qcmIds.length >= 0) {
                updatedCasses = await CassesServices.updateCassesWithQcms(
                    casses_id, 
                    cassesData, 
                    qcmIds
                );
            } else {
                // Otherwise, use the simple update method
                updatedCasses = await CassesServices.updateCasses(casses_id, cassesData);
                console.log("retard",updatedCasses)
            }
            
            return res.status(200).json({ success: true, updated: updatedCasses });
        } catch (err) {
            next(err);
        }
    };

    // Delete a casses
    deleteCasses = async (req, res, next) => {
        try {
            const { casses_id } = req.params;
            const deletedCasses = await CassesServices.deleteCasses(casses_id);
                        console.log(casses_id,deletedCasses)

            return res.status(200).json({ success: true, deleted: deletedCasses });
        } catch (err) {
            next(err);
        }
    };

    // Add QCM to casses
    addQcmToCasses = async (req, res, next) => {
        try {
            const { casses_id } = req.params;
            const { qcmId } = req.body;
            
            if (!qcmId) {
                return res.status(400).json({ 
                    success: false, 
                    message: 'qcmId is required' 
                });
            }
            
            const result = await CassesServices.addQcmToCasses(casses_id, qcmId);
            return res.status(200).json({ success: true, added: result });
        } catch (err) {
            next(err);
        }
    };

    // Remove QCM from casses
    removeQcmFromCasses = async (req, res, next) => {
        try {
            const { casses_id, qcm_id } = req.params;
            
            const result = await CassesServices.removeQcmFromCasses(casses_id, qcm_id);
            return res.status(200).json({ success: true, removed: result });
        } catch (err) {
            next(err);
        }
    };
}

module.exports = new CassesControllers();