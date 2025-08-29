const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

class ModuleServices {
  // Create a new module
  createModule = async (moduleData) => {
    return prisma.Module.create({
      data: moduleData
    });
  };

  // Get all modules
  getAllModules = async () => {
    return prisma.Module.findMany({select : {name :true, id : true,courses:{
       orderBy: {
            createdAt: 'asc'
          }
    }} });
  };

getAllEverything = async () => {
  return prisma.module.findMany({
    select: {
      name: true,
      courses: {
        select: {
          title: true,
          id:true,
          // or you can further filter fields inside qcms
        }
      }
    }
  });
};

  // Get a module by ID
  getModuleById = async (id) => {
    return prisma.Module.findUnique({
      where: { id },
      include:{
        courses:{
          orderBy: {
            createdAt: 'asc'
          }
        }
      }
      
    });
  };

  // Update a module
  updateModule = async (id, moduleData) => {
    return prisma.Module.update({
      where: { id },
      data: moduleData
    });
  };

  // Delete a module
  deleteModule = async (id) => {
    return prisma.Module.delete({
      where: { id }
    });
  };

  // Optional: Get all modules for a specific catalogue
  getModulesByCatalogueId = async (catalogueId) => {
    return prisma.Module.findUnique({
      where: { catalogueId }
    });
  };
}

module.exports = new ModuleServices();
