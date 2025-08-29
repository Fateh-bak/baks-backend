// Core dependencies
const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");
const session = require('express-session');
const cookieParser = require('cookie-parser');
const swaggerUi = require('swagger-ui-express');
const YAML = require('yamljs');
const swaggerDocument = YAML.load("./swager.yaml");
const rateLimit = require('express-rate-limit');
// const limiter = rateLimit({
//   windowMs: 1 * 60 * 1000, // 1 minutes
//   max: 100, // limit each IP to 100 requests per windowMs
//   message: 'Too many requests from this IP, please try again later.',

// });

const passport = require("./config/passport")



// Session store setup
const MySQLStore = require('express-mysql-session')(session);
const options = {
  host: 'localhost',
  port: 3306,
  user: 'root',
  password: 'root',
  database: 'qcmedica'
};
const sessionStore = new MySQLStore(options);



// Middleware
const {errorHandler} = require("./middelwars");

// Routers
// const qcmRouter = require("./routes/qcmRouter.js");
const {UserRouter,AdminRouter,CatalogueRouter,ModuleRouter, AbonnementRouter, QCMRouter, SessionRouter, CommentRouter, CourseRouter, EditRequestRouter, GoogleRouter, CassesRouter} = require("./routes");


// Server configuration
const app = express();
const port = 4040;

app.use('/uploads', express.static('uploads'));

app.use(cors({
  origin: ["http://localhost:3000","http://localhost:3001"], // your frontend URL
  credentials: true
}));


app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());
app.use(cookieParser());

app.use(session({
  secret: 'secret',
  store: sessionStore,
  resave: false,
  saveUninitialized: false,
  cookie: {
    maxAge: 24 * 60 * 60 * 1000, // 1 day
    httpOnly: true,              // protect against XSS
    // Dynamic sameSite based on environment
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
    // Dynamic secure based on environment
    secure: process.env.NODE_ENV === 'production' ? true : false
  }
}));


// Session configuration
// app.use(session({
//   secret: 'secret',
//   store: sessionStore,
//   resave: false,
//   saveUninitialized: true,
//   cookie: {
//     maxAge: 24 * 60 * 60 * 1000, // 1 day
//     httpOnly: false,
//   }
// }));

// rate limiter
// app.use(limiter)



// Routes
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));
// app.use("/api/qcms", qcmRouter);
app.use("/api/users", UserRouter);
app.use("/api/modules", ModuleRouter);
app.use("/api/abonnements", AbonnementRouter);
app.use("/api/qcms", QCMRouter);
app.use("/api/sessions", SessionRouter);
app.use("/api/catalogues", CatalogueRouter);
app.use("/api/admin",AdminRouter)
app.use("/api/comments",CommentRouter)
app.use("/api/courses",CourseRouter)
app.use('/api/edit-requests',EditRequestRouter)
app.use('/api/cases',CassesRouter)

app.use('/api/auth',GoogleRouter)


// Catch-all for non-existent routes
app.use((req, res, next) => {
  res.status(404).json({ message: "Route doesn't exist" });
});

app.use(passport.initialize());
app.use(passport.session());

// Error handler
app.use(errorHandler);

// Start server
app.listen(port, "0.0.0.0", () => {
  (`qcmedica listening on port ${port}`);
});
