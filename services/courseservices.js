const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

class CourseService {
  // ====================== CRUD Operations ======================

  // Create a new Course
  createCourse = async (courseData) => {
    return prisma.course.create({
      data: courseData,
      include: {
        module: true, // Include module information if course is assigned to a module
      },
    });
  };

  // Get all Courses
  getAllCourses = async () => {
    return prisma.course.findMany({
      include: {
        module: true, // Include module information
        
        qcms:true
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  };

  // Get Course by ID
  getCourseById = async (id) => {
    return prisma.course.findUnique({
      where: { id },
      include: {
        module: true,
        qcms: true, 

      },
    });
  };

  // Update a Course
  updateCourse = async (id, courseData) => {
    return prisma.course.update({
      where: { id },
      data: courseData,
      include: {
        module: true,
      },
    });
  };

  // Delete a Course
  deleteCourse = async (id) => {
    return prisma.course.delete({
      where: { id },
    });
  };

  // ====================== Module Assignment Operations ======================

  // Get Courses by module
  getCoursesByModule = async (moduleId) => {
    return prisma.course.findMany({
      where: {
        moduleId: moduleId,
      },
      include: {
        module: true,
      },
      orderBy: {
        title: 'asc',
      },
    });
  };

  // Get courses by array of module IDs
  getCoursesByModules = async (moduleIds) => {
    return prisma.course.findMany({
      where: {
        moduleId: {
          in: moduleIds,
        },
      },
      include: {
        module: true,
      },
      take: 500,
      orderBy: {
        title: 'asc',
      },
    });
  };

  // Count Courses by module
  countCoursesByModule = async ({ moduleId, status, searchTerm }) => {
    let whereCondition = {};

    if (moduleId) {
      whereCondition.moduleId = moduleId;
    }

    if (status && status !== "All") {
      whereCondition.status = status;
    }

    if (searchTerm) {
      whereCondition.OR = [
        { title: { contains: searchTerm, mode: 'insensitive' } },
        { description: { contains: searchTerm, mode: 'insensitive' } },
      ];
    }

    return prisma.course.count({
      where: whereCondition,
    });
  };

  // Assign multiple courses to a module
  assignCoursesToModule = async (moduleId, courseIds) => {
    // First, verify that the module exists
    const module = await prisma.module.findUnique({
      where: { id: moduleId },
    });

    if (!module) {
      throw new Error('Module not found');
    }

    // Update all specified courses to assign them to the module
    const updatedCourses = await prisma.course.updateMany({
      where: {
        id: { in: courseIds },
      },
      data: {
        moduleId: moduleId,
      },
    });

    // Return the updated courses with their module information
    return prisma.course.findMany({
      where: {
        id: { in: courseIds },
      },
      include: {
        module: true,
      },
    });
  };

  // Remove courses from a module (set moduleId to null)
  removeCoursesFromModule = async (courseIds) => {
    const updatedCourses = await prisma.course.updateMany({
      where: {
        id: { in: courseIds },
      },
      data: {
        moduleId: null,
      },
    });

    return prisma.course.findMany({
      where: {
        id: { in: courseIds },
      },
      include: {
        module: true,
      },
    });
  };

  // Get courses that are not assigned to any module or to a specific module
  getAvailableCoursesForModule = async (moduleId = null) => {
    let whereCondition = {
      moduleId: null, // Courses not assigned to any module
    };

    // If moduleId is provided, also include courses already assigned to that module
    if (moduleId) {
      whereCondition = {
        OR: [
          { moduleId: null },
          { moduleId: moduleId },
        ],
      };
    }

    return prisma.course.findMany({
      where: whereCondition,
      include: {
        module: true,
      },
      orderBy: {
        title: 'asc',
      },
    });
  };

  // Get Course IDs by module and filters
  getCourseIdsByModuleAndFilters = async ({ moduleIds, status, searchTerm }) => {
    let whereCondition = {};

    if (moduleIds && moduleIds.length > 0) {
      whereCondition.moduleId = { in: moduleIds };
    }

    if (status && status !== "All") {
      whereCondition.status = status;
    }

    if (searchTerm) {
      whereCondition.OR = [
        { title: { contains: searchTerm, mode: 'insensitive' } },
        { description: { contains: searchTerm, mode: 'insensitive' } },
      ];
    }

    const courses = await prisma.course.findMany({
      where: whereCondition,
      select: { id: true },
      orderBy: { title: 'asc' },
    });

    return courses.map((course) => course.id);
  };

  // Get courses by module and status
  getCoursesByModuleAndStatus = async (moduleIds, statuses) => {
    return prisma.course.findMany({
      where: {
        AND: [
          { moduleId: { in: moduleIds } },
          { status: { in: statuses } },
        ],
      },
      include: {
        module: true,
      },
    });
  };
}

module.exports = new CourseService();