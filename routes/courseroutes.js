const express = require('express');
const {CourseController} = require('../controllers'); // Ensure the path is correct
const {authHandler, subHandler, imagesHandler} = require('../middelwars')
const CourseRouter = express.Router();

// Routes for Course management
CourseRouter.route('/')
  // .all(authHandler,subHandler)
  .get(CourseController.getAllCourses) // Get all Courses
  .post(CourseController.createCourse); // Create a new Course

CourseRouter.route('/:id')
  // .all(authHandler,subHandler)
  .get(CourseController.getCourseById) // Get a Course by ID
  .put(CourseController.updateCourse) // Update a Course
  .delete(CourseController.deleteCourse); // Delete a Course

// Additional routes for Course management
CourseRouter.get('/by-module',  CourseController.getCoursesByModule); // Get Courses by module
CourseRouter.post('/get/countByModule',  CourseController.countCoursesByModule);
CourseRouter.post('/assign-to-module',  CourseController.assignCoursesToModule); // Assign multiple courses to a module
CourseRouter.post('/remove-from-module',  CourseController.removeCoursesFromModule); // Remove courses from a module
CourseRouter.get('/available-for-module/:moduleId', authHandler, subHandler, CourseController.getAvailableCoursesForModule); // Get courses not assigned to a specific module

module.exports = CourseRouter;