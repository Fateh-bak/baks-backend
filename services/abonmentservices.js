const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

class AbonnementService {
    // Create a new abonnement
    createAbonnement = async (abonnementData) => {
        return prisma.abonnement.create({
            data: abonnementData,
        });
    };

    // Get all abonnements
    getAllAbonnements = async () => {
        return prisma.abonnement.findMany();
    };

    // Get an abonnement by ID
    getAbonnementById = async (id) => {
        return prisma.abonnement.findUnique({
            where: { id },
        });
    };
    // Get an abonnement by Tag
    getAbonnementByTag = async (tag) => {
        return prisma.abonnement.findUnique({
            where: { tag : tag },
        });
    };
    // Update an abonnement
    updateAbonnement = async (id, abonnementData) => {
        return prisma.abonnement.update({
            where: { id },
            data: abonnementData,
        });
    };

    // Delete an abonnement
    deleteAbonnement = async (id) => {
        return prisma.abonnement.delete({
            where: { id },
        });
    };
       // Get all abonnements by User ID
       getAbonnementsByUserId = async (userId) => {
        return prisma.abonnement.findFirst({
            where: {
                userId: userId,
                expirationDate: {
                    gt: new Date(), // Greater than today's date
                },
            },
            orderBy : {
                creationDate : "desc"
            }
        });
    };

    // Get active abonnements by User ID (expiration date is in the future)
    getActiveAbonnementsByUserId = async (userId) => {
        return prisma.abonnement.findMany({
            where: {
                userId: userId,
                expirationDate: {
                    gt: new Date(), // 'gt' stands for greater than
                },
            },
        });
    };
}

module.exports = new AbonnementService();
