const {AbonnementService,CatalogueServices} = require('../services');
const { getAbonnementById } = require('../services/abonmentservices');

class AbonnementController {
    calculateExpirationDate = (duration) => {
        const now = new Date();
        switch (duration) {
            case 'annuelle':
                return new Date(now.setFullYear(now.getFullYear() + 1));
            case 'semestrielle':
                return new Date(now.setMonth(now.getMonth() + 6));
            case 'modulaire_courte':
                return new Date(now.setDate(now.getDate() + 28)); // 4 weeks
            case 'modulaire_moy':
                return new Date(now.setDate(now.getDate() + 49)); // 7 weeks
            case 'modulaire_longue':
                return new Date(now.setDate(now.getDate() + 70)); // 10 weeks
            default:
                return now; // Default to current date if unknown duration
        }
    };

    createAbonnement = async (req, res, next) => {
        try {
            const { userId, catalogueId } = req.body;
            const catalogue = await CatalogueServices.getCatalogueById(catalogueId);
            if (!catalogue) {
                return res.status(404).json({ message: 'Catalogue not found' });
            }
            const expirationDate = this.calculateExpirationDate(catalogue.duration);
            const abonnementData = { userId, catalogueId, creationDate: new Date(), expirationDate };
            const abonnement = await AbonnementService.createAbonnement(abonnementData);
            return res.status(201).json({success :true, abonnement});
        } catch (error) {
            next(error);
        }
    };

    getAllAbonnements = async (req, res, next) => {
        try {
            const abonnements = await AbonnementService.getAllAbonnements();
            res.status(200).json(abonnements);
        } catch (error) {
            next(error);
        }
    };

    getAbonnementById = async (req, res, next) => {
        try {
            const { id } = req.params;
            const abonnement = await AbonnementService.getAbonnementById(id);
            if (!abonnement) {
                return res.status(404).json({ message: 'Abonnement not found' });
            }
            res.status(200).json(abonnement);
        } catch (error) {
            next(error);
        }
    };

    getAbonnementsByUserId = async (req, res, next) => {
        try {
            const { userId } = req.params;
            const abonnements = await AbonnementService.getAbonnementsByUserId(userId);
            res.status(200).json(abonnements);
        } catch (error) {
            next(error);
        }
    };

    getActiveAbonnementsByUserId = async (req, res, next) => {
        try {
            const { userId } = req.params;
            const activeAbonnements = await AbonnementService.getActiveAbonnementsByUserId(userId);
            res.status(200).json(activeAbonnements);
        } catch (error) {
            next(error);
        }
    };

    updateAbonnement = async (req, res, next) => {
        try {
            const { abonnementId } = req.params;
            const {catalogueId} = req.body;
            const activeab = await getAbonnementById(abonnementId)
            if(activeab?.updates){
                const updatedAbonnement = await AbonnementService.updateAbonnement(abonnementId, {catalogueId: catalogueId,updates : 0});

                return res.status(200).json({success:true,updatedAbonnement});

            }
            return next()
        } catch (error) {
            next(error);
        }
    };
    changeAbonnementCatalogue = async (req, res, next) => {
        try {
            const { abonnementId } = req.params;
            const abonnementData = req.body;
            const updatedAbonnement = await AbonnementService.updateAbonnement(abonnementId, abonnementData);
            res.status(200).json(updatedAbonnement);
        } catch (error) {
            next(error);
        }
    };
    deleteAbonnement = async (req, res, next) => {
        try {
            const { abonnementId } = req.params;
            await AbonnementService.deleteAbonnement(abonnementId);
            res.status(200).json({ success : true, message: 'Abonnement successfully deleted' });
        } catch (error) {
            next(error);
        }
    };
}

module.exports = new AbonnementController();
