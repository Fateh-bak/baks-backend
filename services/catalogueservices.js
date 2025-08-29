const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

class CatalogueServices {
    // Create a new catalogue
    createCatalogue = async (catalogueData, moduleIds = []) => {
        return prisma.catalogue.create({
            data: {
                ...catalogueData,
                modules: {
                    create: moduleIds.map((moduleId) => ({
                        module: {
                            connect: { id: moduleId }, // connect Module by id
                        },
                    })),
                },
            },
            include: {
                modules: {
                    include: {
                        module: {
                            include: {
                                courses: true, // 👈 proper relation
                            },
                        },
                    },
                },
            },
        });
    };

    // Get all catalogues
    getAllCatalogues = async () => {
        return prisma.catalogue.findMany({
            where: { hidden: false },
            include: {
                modules: {
                    include: {
                        module: {
                            select: { name: true, courses: true }
                        }
                    }
                }, // Include related modules in the response
            },
        });
    };

    getCatalogueById = async (id) => {
        return prisma.catalogue.findUnique({
            where: { id },
            include: {
                modules: {
                    include: {
                        module: {
                            select: {
                                id: true, // Include module ID for frontend
                                name: true,
                                courses: {   // 👈 relation, not JSON
                                    select: {
                                        id: true,
                                        title: true,
                                        content: true,
                                    },
                                },
                            },
                        },
                    },
                },
            },
        });
    };

    // get catalogue id by tag
    getDemoid = async (tag) => {
        return prisma.catalogue.findFirst({
            where: { tag: tag }
        })
    }

    // Original update method (for simple updates without modules)
    updateCatalogue = async (id, data) => {
        return prisma.catalogue.update({
            where: { id },
            data,
            include: {
                modules: true, // Include related modules in the response
            },
        });
    };

    // New method to update catalogue with modules
    updateCatalogueWithModules = async (id, catalogueData, moduleIds = []) => {
        // Use a transaction to ensure data consistency
        return prisma.$transaction(async (prisma) => {
            // First, delete all existing module relationships for this catalogue
            await prisma.moduleOnCatalogue.deleteMany({
                where: { catalogueId: id }
            });

            // Update the catalogue data and create new module relationships
            const updatedCatalogue = await prisma.catalogue.update({
                where: { id },
                data: {
                    ...catalogueData,
                    modules: {
                        create: moduleIds.map((moduleId) => ({
                            moduleId: moduleId // Use moduleId instead of nested connect
                        }))
                    }
                },
                include: {
                    modules: {
                        include: {
                            module: {
                                select: {
                                    id: true,
                                    name: true,
                                    courses: {
                                        select: {
                                            id: true,
                                            title: true,
                                            content: true,
                                        },
                                    },
                                },
                            },
                        },
                    },
                },
            });

            return updatedCatalogue;
        });
    };

    // Delete a catalogue
    deleteCatalogue = async (id) => {
        return prisma.catalogue.delete({ where: { id } });
    };
}

module.exports = new CatalogueServices();