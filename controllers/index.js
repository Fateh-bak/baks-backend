const UserController = require("./usercontrollers");
const CatalogueControllers = require("./cataloguecontrollers");
const ModuleController = require("./modulecontrollers")
const AbonnementController = require("./abonementcontrollers")
const QCMController = require("./qcmcontroller")
const SessionController = require("./sessioncontrollers")
const CommentControllerinstance = require("./commentcontrollers");
const CourseController = require("./coursecontrollers")
const EditRequestController = require("./editrequestcontroller")
const CassesControllers = require("./casescontrollers")


module.exports = {
  UserController: UserController,
  CatalogueControllers: CatalogueControllers,
  ModuleController:ModuleController,
  AbonnementController : AbonnementController,
  QCMController : QCMController,
  SessionController :SessionController,
  CommentController : CommentControllerinstance,
  CourseController:CourseController,
  EditRequestController:EditRequestController,
  CassesControllers:CassesControllers
  


};
