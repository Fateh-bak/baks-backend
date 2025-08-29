const { CourseService } = require('../services'); // Adjust the path as necessary

class CourseController {
  // ====================== CRUD Operations ======================

  // Create a new Course
  createCourse = async (req, res, next) => {
    try {
      const courseData = req.body;
      const course = await CourseService.createCourse(courseData);
      res.status(201).json(course);
    } catch (error) {
      next(error);
    }
  };

  // Get all Courses
  getAllCourses = async (req, res, next) => {
    try {
      const courses = await CourseService.getAllCourses();
      res.json(courses);
    } catch (error) {
      next(error);
    }
  };

  // Get Course by ID
  getCourseById = async (req, res, next) => {
    try {
      const { id } = req.params;
      const course = await CourseService.getCourseById(id);

      if (!course) {
        return res.status(404).json({ message: 'Course not found' });
      }

      res.json(course);
    } catch (error) {
      next(error);
    }
  };

  // Update a Course
  updateCourse = async (req, res, next) => {
    try {
      const { id } = req.params;
      const courseData = req.body;
      const updatedCourse = await CourseService.updateCourse(id, courseData);
      res.json(updatedCourse);
    } catch (error) {
      next(error);
    }
  };

  // Delete a Course
  deleteCourse = async (req, res, next) => {
    try {
      const { id } = req.params;
      await CourseService.deleteCourse(id);
      res.status(200).json({ message: 'Course successfully deleted' });
    } catch (error) {
      next(error);
    }
  };

  // ====================== Module Assignment Operations ======================

  // Get Courses by module
  getCoursesByModule = async (req, res, next) => {
    try {
      const moduleId = req.query.moduleId;

      if (!moduleId) {
        return res.status(400).json({ message: "Please provide 'moduleId' query parameter" });
      }

      const courses = await CourseService.getCoursesByModule(moduleId);
      res.json(courses);
    } catch (error) {
      next(error);
    }
  };

  // Count Courses by module
  countCoursesByModule = async (req, res, next) => {
    try {
      const { moduleId, status, searchTerm } = req.body;

      const count = await CourseService.countCoursesByModule({ 
        moduleId, 
        status, 
        searchTerm 
      });
      res.json({ success: true, count });
    } catch (error) {
      next(error);
    }
  };

  // Assign multiple courses to a module
  assignCoursesToModule = async (req, res, next) => {
    try {
      const { moduleId, courseIds } = req.body;

      if (!moduleId) {
        return res.status(400).json({ message: "Please provide 'moduleId'" });
      }

      if (!courseIds || !Array.isArray(courseIds) || courseIds.length === 0) {
        return res.status(400).json({ 
          message: "Please provide a non-empty array of 'courseIds'" 
        });
      }

      const updatedCourses = await CourseService.assignCoursesToModule(moduleId, courseIds);
      
      res.json({
        success: true,
        message: `${courseIds.length} course(s) successfully assigned to module`,
        courses: updatedCourses
      });
    } catch (error) {
      if (error.message === 'Module not found') {
        return res.status(404).json({ message: 'Module not found' });
      }
      next(error);
    }
  };

  // Remove courses from module
  removeCoursesFromModule = async (req, res, next) => {
    try {
      const { courseIds } = req.body;

      if (!courseIds || !Array.isArray(courseIds) || courseIds.length === 0) {
        return res.status(400).json({ 
          message: "Please provide a non-empty array of 'courseIds'" 
        });
      }

      const updatedCourses = await CourseService.removeCoursesFromModule(courseIds);
      
      res.json({
        success: true,
        message: `${courseIds.length} course(s) successfully removed from module`,
        courses: updatedCourses
      });
    } catch (error) {
      next(error);
    }
  };

  // Get available courses for a module (not assigned to any module or already assigned to this module)
  getAvailableCoursesForModule = async (req, res, next) => {
    try {
      const { moduleId } = req.params;
      const courses = await CourseService.getAvailableCoursesForModule(moduleId);
      res.json(courses);
    } catch (error) {
      next(error);
    }
  };

  // ====================== Additional Filtering Methods ======================

  // Get courses by multiple modules
  getCoursesByModules = async (req, res, next) => {
    try {
      const moduleIds = req.query.moduleIds;

      if (!moduleIds) {
        return res.status(400).json({ message: "Please provide 'moduleIds' query parameter" });
      }

      // Ensure moduleIds is an array
      const moduleIdsArray = typeof moduleIds === 'string' ? [moduleIds] : moduleIds;
      const courses = await CourseService.getCoursesByModules(moduleIdsArray);
      res.json(courses);
    } catch (error) {
      next(error);
    }
  };

  // Get courses by module and status
  getCoursesByModuleAndStatus = async (req, res, next) => {
    try {
      const { moduleIds, statuses } = req.body;

      if (!moduleIds || moduleIds.length === 0) {
        return res.status(400).json({ message: "Please provide a non-empty list of moduleIds." });
      }

      if (!statuses || statuses.length === 0) {
        return res.status(400).json({ message: "Please provide a non-empty list of statuses." });
      }

      const courses = await CourseService.getCoursesByModuleAndStatus(moduleIds, statuses);
      res.json(courses);
    } catch (error) {
      next(error);
    }
  };
}

module.exports = new CourseController();