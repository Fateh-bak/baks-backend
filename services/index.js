const UserServices = require("./userservices");
const CatalogueServices = require("./catalogueservices");
const ModuleServices = require("./moduleservices");
const AbonnementService = require("./abonmentservices")
const QCMService = require("./qcmservices")
const SessionService = require("./sessionservices")
const CommentService = require("./commentservices")
const CourseService = require("./courseservices")
const EditRequestService = require("./editrequestservice")
const CassesServices = require("./caseservices")


module.exports = {
  UserServices: UserServices,
  CatalogueServices: CatalogueServices,
  ModuleServices: ModuleServices,
  AbonnementService :AbonnementService,
  QCMService : QCMService,
  SessionService : SessionService,
  CommentService : CommentService,
  CourseService:CourseService,
  EditRequestService:EditRequestService,
  CassesServices:CassesServices
};
