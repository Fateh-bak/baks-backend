const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

class EditRequestService {
  async createEditRequest(requesterId, qcmId, requestedChanges, reason) {
    return prisma.editRequest.create({
      data: {
        requesterId,
        qcmId,
        requestedChanges,
        reason,
      },
    });
  }

  async getEditRequestById(id) {
    return prisma.editRequest.findUnique({
      where: { id },
      include: {
        qcm: true,
        requester: true,
      },
    });
  }

  async getAllEditRequests(status) {
    const where = {};
    if (status) {
      where.status = status;
    }
    return prisma.editRequest.findMany({
      where,
      include: {
        qcm: true,
        requester: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async updateEditRequestStatus(id, status, adminId, adminResponse) {
    return prisma.editRequest.update({
      where: { id },
      data: {
        status,
        resolvedAt: new Date(),
        resolvedById: adminId,
        adminResponse,
      },
    });
  }

  async applyEditRequest(id) {
    const editRequest = await prisma.editRequest.findUnique({
      where: { id },
      include: { qcm: true },
    });

    if (!editRequest) {
      throw new Error('Edit request not found');
    }

    if (editRequest.status !== 'APPROVED') {
      throw new Error('Only approved edit requests can be applied');
    }

    // Apply the changes to the QCM
    return prisma.qCM.update({
      where: { id: editRequest.qcmId },
      data: editRequest.requestedChanges,
    });
  }
}

module.exports = new EditRequestService();