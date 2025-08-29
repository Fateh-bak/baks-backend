const { PrismaClient, SortOrder } = require("@prisma/client");
const prisma = new PrismaClient();

class SessionService {
  // Create a new session for a user
  createSession = async (userId) => {
    return prisma.session.create({
      data: {
        userId: userId,
      },
    });
  };


  getAllSessionsCountByUserId = async (userId) => {
    return prisma.session.count({
      where: {
        userId: userId,
        hidden : false
      },
    });
  };
  getAllSessionsByUserId = async (userId) => {
    const today = new Date();

    const lastYearDate = new Date();
    lastYearDate.setFullYear(lastYearDate.getFullYear() - 1);

    return prisma.user.findUnique({
        where: {
            id: userId,

        },
        include: {
            sessions: {
                where: {
                    createdAt: {
                        gte: lastYearDate, // Filter sessions created within the last year
                    },
                    hidden : false

                },
                orderBy: {
                    createdAt: "desc", // Order sessions by createdAt parameter in descending order
                },
                select: {
                    id: true,
                    createdAt: true,
                    name: true,
                    total_answered: true,
                    total_correct: true,
                    nb_questions: true,
                },
            },

            abonnement: {
                where: {
                    expirationDate: {
                        gt: today, // Filter abonnement with expiration date greater than today
                    },
                },     
                select : {
                  Catalogue : {
                    select : {
                      name : true
                    }
                  },
                  id : true,
                  expirationDate : true,
                }       },
        },
    });
};

  deletesession = async (sessionId) => {
    return prisma.session.update({
      where: {
        id: sessionId,
      },
      data : { hidden : true}
    });
  };
  deletesessions = async (sessionIds) => {
    return prisma.session.updateMany({
      where: {
        id: { in: sessionIds },
      },
      data : {hiden : true}
    });
  };
  // Get a specific session by its ID
  getSessionById = async (sessionId) => {
    return prisma.session.findUnique({
      where: {
        id: sessionId,
        hidden : false

      },
      include: {
        qcms: { orderBy: {qcm :{ year: "desc" }} }, // Include associated QCMsOnSession
      },
    });
  };

  // Add a QCM to a session
  addQCMToSession = async (sessionId, qcmId, state) => {
    return prisma.qCMsOnSession.create({
      data: {
        sessionId: sessionId,
        qcmId: qcmId,
        state: state,
      },
    });
  };

  // Get a specific QCMOnSession with sessionId and qcmId
  getSpecificQCMOnSession = async (sessionId, qcmId) => {
    return prisma.QCMOnSession.findUnique({
      where: { qcmId_sessionId: { sessionId: sessionId, qcmId: qcmId } },
    });
  };

  // Update the state or response of a QCM in a session
updateQCMOnSession = async (sessionId, qcmId, updateData) => {
  let query;
  if (updateData?.isCorrect) {
    query = {
      total_correct: { increment: 1 },
      total_answered: { increment: 1 },
    };
  } else {
    query = {
      total_incorrect: { increment: 1 },
      total_answered: { increment: 1 },
    };
  }

  try {
    const updatedqcm = await prisma.qCMOnSession.update({
      where: {
        qcmId_sessionId: {
          sessionId,
          qcmId,
        },
      },
      data: updateData,
    });

    const updatedsession = await prisma.session.update({
      where: { id: sessionId },
      data: query,
    });

    // return both separately to avoid collisions
    return { updatedsession, updatedqcm };
  } catch (err) {
    throw new Error(`Failed to update QCM on session: ${err.message}`);
  }
};

  // update session count

  updatesessionindex = async (sessionId, currentIndex) => {
    return await prisma.session.update({
      where: { id: sessionId },
      data: currentIndex,
    });
  };

  // Delete a QCM from a session
  removeQCMFromSession = async (sessionId, qcmId) => {
    return prisma.qCMsOnSession.delete({
      where: {
        sessionId_qcmId: {
          sessionId: sessionId,
          qcmId: qcmId,
        },
      },
    });
  };
  async createSessionWithQCMs(
    userId,
    qcmIds,
    name,
    qcmcount,
    modulesonsession
  ) {
    const session = await prisma.session.create({
      data: {
        userId: userId,
        name: name,
        nb_questions: qcmcount,
        modules: modulesonsession,
      },
    });

    await Promise.all(
      qcmIds.map((qcmId) =>
        prisma.qCMOnSession.create({
          data: {
            sessionId: session.id,
            qcmId: qcmId,
            // Any default values for other fields in QCMOnSession
          },
        })
      )
    );

    // Optionally fetch the newly created session with associated QCMs
    // Adjust according to your needs
    const createdSessionWithQCMs = await prisma.session.findUnique({
      where: { id: session.id },
      include: {
        qcms: true, // This might need adjustment based on how you want to fetch associated QCMs
      },
    });

    return createdSessionWithQCMs;
  }
  // Additional methods for managing sessions and QCMsOnSession can be added here as needed
  // get session with paginations
  async getsessionspages(page = 1, pageSize = 10, userId, filter = {}) {
    let json = { name: filter?.module };
    const offset = (page - 1) * pageSize;
    try {
      let whereClause = { userId,        hidden : false
      }; // Base condition for finding sessions for the user

      // Filtering logic based on filter criteria
      if (filter.contains) {
        whereClause.name = { contains: filter.contains }; // Case-insensitive search
      }

      if (filter.module) {
        whereClause.modules = {
          // Filter by module
          path: "$[*].name",
          array_contains: filter?.module,
        };
      }
      const sessions = await prisma.session.findMany({
        where: whereClause,
        skip: offset,
        take: pageSize,
        orderBy: { createdAt: "desc" }, // Sort by creation date (descending)
      });
      const totalCount = sessions.length;
      const totalPages = Math.ceil(totalCount / pageSize);
      return { sessions, totalCount, totalPages };
    } catch (error) {
      throw new Error("An error occurred while retrieving sessions."); // Rethrow a generic error message for user-friendliness
    }
  }
}

module.exports = new SessionService();
