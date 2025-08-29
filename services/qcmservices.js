const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

class QCMService {
  async countQCMsByCours({ cours, inf, sup, source }) {
    let whereCondition = {
      AND: [{ courseId: { in: cours } }, { year: { gte: sup, lte: inf } }],
    };

    if (source && source !== "All") {
      whereCondition.AND.push({ source: source });
    }

    return prisma.qCM.count({
      where: whereCondition,
    });
  }
  // Create a new QCM
  createQCM = async (qcmData) => {
    return prisma.qCM.create({
      data: qcmData,
    });
  };

  // Get all QCMs
  getAllQCMs = async () => {
    return prisma.qCM.findMany(
      {include : {casses : true}}
    );
  };

  // Get QCM by ID
  getQCMById = async (id, sessionId) => {
    return prisma.qCM.findUnique({
      where: { id },
      include: {
        sessions: { where: { sessionId: sessionId } },
      },
    });
  };

  // Get QCMs by array of cours
  getQCMsByCours = async (cours) => {
    return prisma.qCM.findMany({
      where: {
        cour: {
          in: cours, // Use Prisma's 'in' operator to filter by an array of values
        },
      },
      take: 500, // Limit the number of results to 500
      orderBy: {
        year: "desc", // Order by year in descending order
      },
    });
  };

  // Update a QCM
  updateQCM = async (id, qcmData) => {
    return prisma.qCM.update({
      where: { id },
      data: qcmData,
    });
  };
  async getQCMIdsByCoursAndYears({ cours, sup, inf, source }) {
    let whereCondition = {
      AND: [{ year: { gte: sup, lte: inf } }],
    };

    if (cours && cours.length > 0) {
      whereCondition.AND.push({ courseId: { in: cours } });
    }

    if (source && source !== "All") {
      whereCondition.AND.push({ source: source }); // Assuming a 'source' field exists
    }

    const qcms = await prisma.qCM.findMany({
      where: whereCondition,
      select: { id: true }, // We only need the IDs for session creation,
      orderBy: { year: "desc" },
    });

    return qcms.map((qcm) => qcm.id);
  }
  // Delete a QCM
  deleteQCM = async (id) => {
    return prisma.qCM.delete({
      where: { id },
    });
  };

async deleteQCMWithDependencies(qcmId) {
  return prisma.$transaction(async (prisma) => {
    // Delete from all tables that reference qcmId
    await prisma.comment.deleteMany({ where: { qcmId } });
    await prisma.image.deleteMany({ where: { qcmId } });
    await prisma.editRequest.deleteMany({ where: { qcmId } });
    await prisma.deletionRequest.deleteMany({ where: { qcmId } });

    // ✅ Add missing join table deletions
    await prisma.qCMOnCasses.deleteMany({ where: { qcmId } });
    await prisma.qCMOnSession.deleteMany({ where: { qcmId } });

    // Finally delete the QCM
    return prisma.qCM.delete({ where: { id: qcmId } });
  });
}

  getQCMsByCoursAndYears = async (cours, years) => {
    return prisma.qCM.findMany({
      where: {
        AND: [{ cour: { in: cours } }, { year: { in: years } }],
      },
    });
  };

  async requestQCMDeletion(requesterId, qcmId, reason) {
    // Check if user is a worker
    const user = await prisma.user.findUnique({
      where: { id: requesterId },
    });

    // if (user.role !== "WORKER") {
    //   throw new Error("Only workers can request QCM deletions");
    // }

    return prisma.deletionRequest.create({
      data: {
        requesterId,
        qcmId,
        reason,
      },
    });
  }

  async requestQCMEdit(requesterId, qcmId, changes, reason) {
    // Check if user is a worker
    const user = await prisma.user.findUnique({
      where: { id: requesterId },
    });

    // if (user.role !== "WORKER") {
    //   throw new Error("Only workers can request QCM edits");
    // }

    return prisma.editRequest.create({
      data: {
        requesterId,
        qcmId,
        requestedChanges: changes,
        reason,
      },
    });
  }

  async approveDeletionRequest(requestId, adminId, response) {
    return prisma.$transaction(async (prisma) => {
      const request = await prisma.deletionRequest.findUnique({
        where: { id: requestId },
        include: { qcm: true },
      });
console.log(request?.qcmId)
      if (!request) throw new Error("Deletion request not found");
      if (request.status !== "PENDING")
        throw new Error("Request already processed");
      await this.deleteQCMWithDependencies(request.qcmId);
      return prisma.deletionRequest.update({
        where: { id: requestId },
        data: {
          status: "APPROVED",
          resolvedAt: new Date(),
          resolvedById: adminId,
          adminResponse: response,
        },
        include: { qcm: true, requester: true },
      });
    });
  }

  async rejectDeletionRequest(requestId, adminId, response) {
    return prisma.deletionRequest.update({
      where: { id: requestId },
      data: {
        status: "REJECTED",
        resolvedAt: new Date(),
        resolvedById: adminId,
        adminResponse: response,
      },
      include: { qcm: true, requester: true },
    });
  }

  async approveAndApplyEdit(requestId, adminId, response) {
    const editRequestService = require("./editrequestservice");

    // Update the edit request status
    await editRequestService.updateEditRequestStatus(
      requestId,
      "APPROVED",
      adminId,
      response
    );

    // Apply the changes
    return editRequestService.applyEditRequest(requestId);
  }

  async rejectEditRequest(requestId, adminId, response) {
    const editRequestService = require("./editrequestservice");
    return editRequestService.updateEditRequestStatus(
      requestId,
      "REJECTED",
      adminId,
      response
    );
  }

  async getAllDeletionRequest(status) {
    const where = {};
    if (status) {
      where.status = status;
    }
    return prisma.deletionRequest.findMany({
      where,
      include: {
        qcm: true,
        requester: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });
  }



// CORRECTED: Fixed nested QCM creation with proper Prisma relations
async createCaseWithQCMs(caseData) {
  try {
    // First, get the module to ensure it exists and get its name
    const module = await prisma.module.findUnique({
      where: { id: caseData.moduleId }
    });

    if (!module) {
      throw new Error("Module not found");
    }

    // Verify the course exists and belongs to the module
    const course = await prisma.course.findUnique({
      where: { id: caseData.courseId }
    });

    if (!course) {
      throw new Error("Course not found");
    }

    if (course.moduleId !== caseData.moduleId) {
      throw new Error("Course does not belong to the specified module");
    }

    // Create the case with nested QCMs using proper relation syntax
    const result = await prisma.casses.create({
      data: {
        title: caseData.title,
        content: caseData.content,
        course: {
          connect: {
            id: caseData.courseId
          }
        },
        module: {
          connect: {
            id: caseData.moduleId
          }
        },
        qcms: {
          create: caseData.qcms.map(qcm => ({
            qcm: {
              create: {
                qcm_choices: qcm.qcm_choices,
                ctitle: qcm.ctitle,
                year: qcm.year,
                qcm_responses: qcm.qcm_responses,
                qcm_question: qcm.qcm_question,
                source: qcm.source,
                type: qcm.type,
                isSignaled: qcm.isSignaled,
                // Use relation syntax for both course and module
                course: {
                  connect: {
                    id: caseData.courseId
                  }
                },
                Module: {
                  connect: {
                    name: module.name // Connect to module by name
                  }
                }
              }
            }
          }))
        }
      },
      include: {
        course: true,
        module: true,
        qcms: {
          include: {
            qcm: {
              include: {
                Module: true,
                course: true
              }
            }
          }
        }
      }
    });

    return result;
  } catch (error) {
    console.error('Error creating case with QCMs:', error);
    throw error;
  }
}

// Alternative approach: Create case first, then QCMs separately
async createCaseWithQCMsAlternative(caseData) {
  const transaction = await prisma.$transaction(async (tx) => {
    try {
      // First, get the module to ensure it exists
      const module = await tx.module.findUnique({
        where: { id: caseData.moduleId }
      });

      if (!module) {
        throw new Error("Module not found");
      }

      // Create the case first
      const createdCase = await tx.casses.create({
        data: {
          title: caseData.title,
          content: caseData.content,
          courseId: caseData.courseId,
          moduleId: caseData.moduleId
        }
      });

      // Create QCMs and associate them with the case
      const createdQCMs = [];
      
      for (const qcmData of caseData.qcms) {
        // Create the QCM
        const qcm = await tx.qCM.create({
          data: {
            qcm_choices: qcmData.qcm_choices,
            ctitle: qcmData.ctitle,
            year: qcmData.year,
            qcm_responses: qcmData.qcm_responses,
            qcm_question: qcmData.qcm_question,
            source: qcmData.source,
            type: qcmData.type,
            mtitle: module.name, // Use the module name from the fetched module
            courseId: caseData.courseId,
            isSignaled: qcmData.isSignaled
          }
        });

        // Create the association between QCM and Case
        await tx.qCMOnCasses.create({
          data: {
            qcmId: qcm.id,
            cassesId: createdCase.id
          }
        });

        createdQCMs.push(qcm);
      }

      // Return the case with its QCMs
      return {
        ...createdCase,
        qcms: createdQCMs
      };

    } catch (error) {
      console.error('Transaction error:', error);
      throw error;
    }
  });

  return transaction;
}

// Helper function to validate case data before creation
async validateCaseData(caseData) {
  const errors = [];

  if (!caseData.title?.trim()) {
    errors.push("Case title is required");
  }

  if (!caseData.content?.trim()) {
    errors.push("Case content is required");
  }

  if (!caseData.moduleId) {
    errors.push("Module ID is required");
  }

  if (!caseData.courseId) {
    errors.push("Course ID is required");
  }

  if (!caseData.qcms || caseData.qcms.length === 0) {
    errors.push("At least one QCM is required");
  }

  // Validate each QCM
  if (caseData.qcms) {
    caseData.qcms.forEach((qcm, index) => {
      if (!qcm.ctitle?.trim()) {
        errors.push(`QCM ${index + 1} title is required`);
      }

      if (!qcm.qcm_question?.trim()) {
        errors.push(`QCM ${index + 1} question is required`);
      }

      if (!qcm.qcm_choices || qcm.qcm_choices.length < 2) {
        errors.push(`QCM ${index + 1} must have at least 2 choices`);
      }

      if (!qcm.qcm_responses || qcm.qcm_responses.length === 0) {
        errors.push(`QCM ${index + 1} must have response data`);
      }
    });
  }

  return errors;
}


// Add these methods to your QCMService class

async requestCaseDeletion(requesterId, caseId, reason) {
  // Check if user is a worker
  const user = await prisma.user.findUnique({
    where: { id: requesterId },
  });

  // if (user.role !== "WORKER") {
  //   throw new Error("Only workers can request case deletions");
  // }

  // Check if case exists
  const caseExists = await prisma.casses.findUnique({
    where: { id: caseId }
  });

  if (!caseExists) {
    throw new Error("Case not found");
  }

  return prisma.deletionRequest.create({
    data: {
      type: 'CASE',
      requesterId,
      caseId,
      reason,
    },
    include: {
      requester: true,
      case: {
        include: {
          course: true,
          module: true,
          qcms: {
            include: {
              qcm: true
            }
          }
        }
      }
    }
  });
}

// Update the existing requestQCMDeletion to use the new type field
async requestQCMDeletion(requesterId, qcmId, reason) {
  // Check if user is a worker
  const user = await prisma.user.findUnique({
    where: { id: requesterId },
  });

  // if (user.role !== "WORKER") {
  //   throw new Error("Only workers can request QCM deletions");
  // }

  // Check if QCM exists
  const qcmExists = await prisma.qCM.findUnique({
    where: { id: qcmId }
  });

  if (!qcmExists) {
    throw new Error("QCM not found");
  }

  return prisma.deletionRequest.create({
    data: {
      type: 'QCM',
      requesterId,
      qcmId,
      reason,
    },
    include: {
      requester: true,
      qcm: {
        include: {
          Module: true,
          course: true
        }
      }
    }
  });
}

// Method to get all deletion requests with proper filtering
async getAllDeletionRequest(status, type) {
  const where = {};
  
  if (status) {
    where.status = status;
  }
  
  if (type) {
    where.type = type;
  }
  
  return prisma.deletionRequest.findMany({
    where,
    include: {
      qcm: {
        include: {
          Module: true,
          course: true
        }
      },
      case: {
        include: {
          course: true,
          module: true,
          qcms: {
            include: {
              qcm: true
            }
          }
        }
      },
      requester: true,
    },
    orderBy: {
      createdAt: "desc",
    },
  });
}

// Method to check if there are pending deletion requests
async hasPendingDeletionRequest(type, targetId) {
  const where = {
    status: 'PENDING',
    type: type
  };

  if (type === 'QCM') {
    where.qcmId = targetId;
  } else if (type === 'CASE') {
    where.caseId = targetId;
  }

  const count = await prisma.deletionRequest.count({ where });
  return count > 0;
}
}

module.exports = new QCMService();
