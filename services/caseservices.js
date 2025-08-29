const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

class CassesServices {
    // Create a new casses
    createCasses = async (cassesData, qcmIds = []) => {
        return prisma.casses.create({
            data: {
                ...cassesData,
                qcms: {
                    create: qcmIds.map((qcmId) => ({
                        qcm: {
                            connect: { id: qcmId },
                        },
                    })),
                },
            },
            include: {
                course: {
                    select: {
                        id: true,
                        title: true,
                    },
                },
                module: {
                    select: {
                        id: true,
                        name: true,
                    },
                },
                qcms: {
                    include: {
                        qcm: {
                            select: {
                                id: true,
                                qcm_question: true,
                                qcm_choices: true,
                                qcm_responses: true,
                                ctitle: true,
                                year: true,
                                source: true,
                                type: true,
                            },
                        },
                    },
                },
            },
        });
    };

    // Get all casses
    getAllCasses = async () => {
        return prisma.casses.findMany({
            include: {
                course: {
                    select: {
                        id: true,
                        title: true,
                    },
                },
                module: {
                    select: {
                        id: true,
                        name: true,
                    },
                },
                qcms: {
                    include: {
                        qcm: {
                            select: {
                                id: true,
                                qcm_question: true,
                                qcm_choices: true,
                                qcm_responses: true,
                                ctitle: true,
                                year: true,
                                source: true,
                                type: true,
                            },
                        },
                    },
                },
            },
            orderBy: {
                createdAt: 'desc',
            },
        });
    };

    // Get casses by ID
    getCassesById = async (id) => {
        return prisma.casses.findUnique({
            where: { id },
            include: {
                course: {
                    select: {
                        id: true,
                        title: true,
                        content: true,
                    },
                },
                module: {
                    select: {
                        id: true,
                        name: true,
                    },
                },
                qcms: {
                    include: {
                        qcm: {
                            select: {
                                id: true,
                                qcm_question: true,
                                qcm_choices: true,
                                qcm_responses: true,
                                ctitle: true,
                                year: true,
                                source: true,
                                type: true,
                                mtitle: true,
                            },
                        },
                    },
                },
            },
        });
    };

    // Get casses by course ID
    getCassesByCourseId = async (courseId) => {
        return prisma.casses.findMany({
            where: { courseId },
            include: {
                course: {
                    select: {
                        id: true,
                        title: true,
                    },
                },
                module: {
                    select: {
                        id: true,
                        name: true,
                    },
                },
                qcms: {
                    include: {
                        qcm: {
                            select: {
                                id: true,
                                qcm_question: true,
                                qcm_choices: true,
                                qcm_responses: true,
                                ctitle: true,
                                year: true,
                                source: true,
                                type: true,
                            },
                        },
                    },
                },
            },
            orderBy: {
                createdAt: 'desc',
            },
        });
    };

    // Get casses by module ID
    getCassesByModuleId = async (moduleId) => {
        return prisma.casses.findMany({
            where: { moduleId },
            include: {
                course: {
                    select: {
                        id: true,
                        title: true,
                    },
                },
                module: {
                    select: {
                        id: true,
                        name: true,
                    },
                },
                qcms: {
                    include: {
                        qcm: {
                            select: {
                                id: true,
                                qcm_question: true,
                                qcm_choices: true,
                                qcm_responses: true,
                                ctitle: true,
                                year: true,
                                source: true,
                                type: true,
                            },
                        },
                    },
                },
            },
            orderBy: {
                createdAt: 'desc',
            },
        });
    };

    // Original update method (for simple updates without QCMs)
    updateCasses = async (id, data) => {
        return prisma.casses.update({
            where: { id },
            data,
            include: {
                course: {
                    select: {
                        id: true,
                        title: true,
                    },
                },
                module: {
                    select: {
                        id: true,
                        name: true,
                    },
                },
                qcms: {
                    include: {
                        qcm: {
                            select: {
                                id: true,
                                qcm_question: true,
                                qcm_choices: true,
                                qcm_responses: true,
                                ctitle: true,
                                year: true,
                                source: true,
                                type: true,
                            },
                        },
                    },
                },
            },
        });
    };

    // New method to update casses with QCMs
    updateCassesWithQcms = async (id, cassesData, qcmIds = []) => {
        // Use a transaction to ensure data consistency
        return prisma.$transaction(async (prisma) => {
            // First, delete all existing QCM relationships for this casses
            await prisma.qCMOnCasses.deleteMany({
                where: { cassesId: id }
            });

            // Update the casses data and create new QCM relationships
            const updatedCasses = await prisma.casses.update({
                where: { id },
                data: {
                    ...cassesData,
                    qcms: {
                        create: qcmIds.map((qcmId) => ({
                            qcmId: qcmId
                        }))
                    }
                },
                include: {
                    course: {
                        select: {
                            id: true,
                            title: true,
                        },
                    },
                    module: {
                        select: {
                            id: true,
                            name: true,
                        },
                    },
                    qcms: {
                        include: {
                            qcm: {
                                select: {
                                    id: true,
                                    qcm_question: true,
                                    qcm_choices: true,
                                    qcm_responses: true,
                                    ctitle: true,
                                    year: true,
                                    source: true,
                                    type: true,
                                },
                            },
                        },
                    },
                },
            });

            return updatedCasses;
        });
    };

    // Helper method to delete QCM with all its dependencies
    deleteQCMWithDependencies = async (qcmId, transaction = null) => {
        const prismaClient = transaction || prisma;
        
        // Delete all related records first
        await prismaClient.comment.deleteMany({ where: { qcmId } });
        await prismaClient.image.deleteMany({ where: { qcmId } });
        await prismaClient.qCMOnSession.deleteMany({ where: { qcmId } });
        await prismaClient.editRequest.deleteMany({ where: { qcmId } });
        await prismaClient.deletionRequest.deleteMany({ where: { qcmId } });
        await prismaClient.qCMOnCasses.deleteMany({ where: { qcmId } });
        
        // Finally delete the QCM itself
        return prismaClient.qCM.delete({ where: { id: qcmId } });
    };

deleteCasses = async (id) => {
    return prisma.casses.delete({
        where: { id }
    });
};


    // Alternative method: Delete case but keep QCMs (original behavior)
    deleteCassesOnly = async (id) => {
        return prisma.casses.delete({ where: { id } });
    };

    // Add QCM to casses
    addQcmToCasses = async (cassesId, qcmId) => {
        return prisma.qCMOnCasses.create({
            data: {
                cassesId,
                qcmId,
            },
        });
    };

    // Remove QCM from casses
    removeQcmFromCasses = async (cassesId, qcmId) => {
        return prisma.qCMOnCasses.delete({
            where: {
                qcmId_cassesId: {
                    qcmId,
                    cassesId,
                },
            },
        });
    };
}

module.exports = new CassesServices();