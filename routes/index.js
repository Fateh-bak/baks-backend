const UserRouter = require("./userroutes");
const CatalogueRouter = require("./catalogueroutes");
const ModuleRouter = require("./moduleroutes");
const AbonnementRouter = require("./abonementroutes");
const QCMRouter = require("./qcmroutes");
const SessionRouter = require("./sessionroutes");
const AdminRouter = require("./adminroutes");
const CommentRouter = require("./commentroutes")
const CourseRouter = require("./courseroutes")
const EditRequestRouter = require("./editrequestrouter");
const GoogleRouter = require("./google_auth");
const CassesRouter = require("./caserouters")
module.exports = {
  UserRouter: UserRouter,
  CatalogueRouter: CatalogueRouter,
  ModuleRouter: ModuleRouter,
  AbonnementRouter: AbonnementRouter,
  QCMRouter: QCMRouter,
  SessionRouter: SessionRouter,
  AdminRouter : AdminRouter,
  CommentRouter : CommentRouter,
  CourseRouter:CourseRouter,
  EditRequestRouter:EditRequestRouter,
  GoogleRouter:GoogleRouter,
  CassesRouter:CassesRouter
};
