// External Libraries
const bcrypt = require("bcrypt");
const { v4: uuidv4 } = require('uuid');
const nodemailer = require('nodemailer');
const mysql = require('mysql');

// Prisma Client
const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

// Services
const { UserServices, SessionService, AbonnementService, CatalogueServices } = require("../services");

// Templates
const generatePasswordResetTemplate = require('../templates/passwordResetTemplate');

// MySQL Pool Configuration
const pool = mysql.createPool({
  connectionLimit: 10,
  host: 'localhost',
  user: 'root',
  password: 'root',
  database: 'qcmedica'
});

class UserController {
  // User Creation
createUser = async (req, res, next) => {
  try {
    const { email, username, password, role } = req.body;
    // Use the role from request if provided, otherwise default to "USER"
    const userRole = role || "USER";
    const inscriptionDate = new Date();
    const demoId = await CatalogueServices.getDemoid("demo");

    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash(password, salt);

    let data = { email, hash, role: userRole, username, inscriptionDate };
    if (demoId?.id) {
      const currentYear = 2100;
      const expirationDate = new Date(currentYear, 10, 1); // Month is zero-based, so 10 represents November
      data = {
        ...data,
        abonnement: {
          create: {
            expirationDate: expirationDate,
            catalogueId: demoId.id
          }
        }
      };
    }
    let user = await UserServices.createuser({ ...data });
    user = exclude(user, "id", "hash", "role", "inscriptionDate");

    return res.status(200).json({ success: true, user });
  } catch (err) {
    next(err);
  }
};

  // User Retrieval
  getAllUsers = async (req, res, next) => {
    try {
      let users = await UserServices.getallusers();
      if (users?.length) {
        users = users.map((user) => exclude(user, "hash"));
        return res.status(200).json({ success: true, users });
      }
      return res.status(200).json({ success: true, message: "Users Empty" });
    } catch (err) {
      next(err);
    }
  };



    getAllAdmins = async (req, res, next) => {
    try {
      let users = await UserServices.getallAdmins();
      if (users?.length) {
        users = users.map((user) => exclude(user, "hash"));
        return res.status(200).json({ success: true, users });
      }
      return res.status(200).json({ success: true, message: "Users Empty" });
    } catch (err) {
      next(err);
    }
  };


      getWorkers = async (req, res, next) => {
    try {
      let users = await UserServices.getworkers();
     
      if (users?.length) {
        users = users.map((user) => exclude(user, "hash"));
        return res.status(200).json({ success: true, users });
      }
      return res.status(200).json({ success: true, users });
    } catch (err) {
      next(err);
    }
  };


  getUser = async (req, res, next) => {
    try {
      const { user_id } = req.params;

      let user = await UserServices.getuserbyidoremail(user_id);
      if (user) {
        return res.status(200).json({ success: true, user });
      }
      return next();
    } catch (err) {
      next(err);
    }
  };

  // User Authentication
  isAuth = async (req, res, next) => {
    try {
      return res.status(200).json({ connected: true });
    } catch (err) {
      next(err);
    }
  };

  login = async (req, res, next) => {
    try {
      const { email, password } = req.body;
      let user = await UserServices.getuserbyidoremaillogin(email);
      if (!user) {
        return res.status(422).json({ success: false, message: "Wrong email or password" });
      }

      const match = await bcrypt.compare(password, user.hash);
      if (!match) {
        return res.status(422).json({ success: false, message: "Wrong email or password" });
      }

      req.session.auth = { user };

      user.user_id = user.id;
      user = exclude(user, "id", "hash", "inscriptionDate");
      return res.status(200).send({ success: true, user });
    } catch (err) {
      next(err);
    }
  };

  logout = async (req, res, next) => {
    try {
      req.session.destroy((err) => {
        if (err) {
          return res.status(500).send("Error destroying session");
        }
        res.json({ disconnected: true });
      });
    } catch (err) {
      next(err);
    }
  };

  // User Update
// User Update
updateUserInfo = async (req, res, next) => {
  try {
    let data = {};
    const { user_id } = req.params;
    const { username, password, role, isactive } = req.body;
    
    
    let user = await UserServices.getuserbyidoremail(user_id);

    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    // Update password if provided
    if (password && password.trim()) {
      const salt = await bcrypt.genSalt(10);
      const hash = await bcrypt.hash(password.trim(), salt);
      data.hash = hash;
    }

    // Update username if provided
    if (username && username.trim()) {
      data.username = username.trim();
    }

    // Update role if provided
    if (role) {
      data.role = role;
    }

    // Update active status if provided (explicitly check for boolean)
    if (typeof isactive === 'boolean') {
      data.isactive = isactive;
    }


    // Only update if there's data to update
    if (Object.keys(data).length === 0) {
      return res.status(400).json({ success: false, message: "No data provided for update" });
    }

    user = await UserServices.updateuser(user_id, { ...data });
    
    if (!user) {
      return res.status(500).json({ success: false, message: "Failed to update user" });
    }

    // Prepare response user object
    user.user_id = user.id;
    user = exclude(user, "hash", "id", "inscriptionDate");
    
    return res.status(200).json({ success: true, user });
  } catch (err) {
    console.error('Error in updateUserInfo:', err);
    next(err);
  }
};
  // User Deletion
  deleteUser = async (req, res, next) => {
    try {
      const { user_id } = req.params;
      await UserServices.deleteuser(user_id);
      return res.status(200).json({ success: true, message: "User deleted" });
    } catch (err) {
      next(err);
    }
  };


deactivateuser = async (req, res, next) => {
  try {
    const { id } = req.params;
    const result = await UserServices.deactivateuser(id);
    
    // Properly send response to client
    return res.status(200).json({ success: true, result });
  } catch (err) {
    next(err);
  }
}

activateuser = async (req, res, next) => {
  try {
    const { id } = req.params;
    const result = await UserServices.activateuser(id);
    
    // Properly send response to client
    return res.status(200).json({ success: true, result });
  } catch (err) {
    next(err);
  }
}




  // Password Reset
  sendPasswordResetToken = async (req, res, next) => {
    try {
      const { email } = req.body;
      const user = await UserServices.getuserbyidoremail(email);

      if (!user) {
        return res.status(404).json({ success: false, message: "User not found" });
      }

      req.session.resetToken = {
        id: user.id,
        expiration: Date.now() + 10 * 60 * 1000, // 10 minutes from now
      };

      const transporter = nodemailer.createTransport({
        service: 'Gmail',
        port: 465,
        secure: true,
        auth: {
          user: 'medicaqcm@gmail.com',
          pass: 'vjwg euua qkab dgxh',
        },
      });

      const mailOptions = {
        from: 'medicaqcm@gmail.com',
        to: email,
        subject: 'Password Reset',
        html: generatePasswordResetTemplate(req.sessionID),
      };

      transporter.sendMail(mailOptions, (error, info) => {
        if (error) {
          return res.status(404).json({ success: false, message: error.message });
        } else {
          return res.status(200).json({ success: true, message: "Email sent successfully" });
        }
      });
    } catch (err) {
      next(err);
    }
  };

  resetPassword = async (req, res, next) => {
    try {
      const { password, token } = req.body;

      const results = await new Promise((resolve, reject) => {
        pool.query('SELECT * FROM sessions WHERE session_id = ?', [token], (error, results) => {
          if (error) {
            reject(error);
          } else {
            resolve(results);
          }
        });
      });

      if (results.length === 0) {
        return res.status(404).json({ success: false, message: "User not found" });
      }

      const data = JSON.parse(results[0].data);
      const resetToken = data.resetToken;

      if (!resetToken || resetToken.expiration < Date.now()) {
        return res.status(404).json({ success: false, message: "Invalid or expired token" });
      }

      const { id } = resetToken;
      const user = await UserServices.getuserbyidoremail(id);

      if (!user) {
        return res.status(404).json({ success: false, message: "User not found" });
      }

      const hashedPassword = await bcrypt.hash(password, 10);
      let updateUser = await UserServices.updateuser(id, { hash: hashedPassword });

      delete req.session.resetToken;
      updateUser = exclude(updateUser, "hash");

      if (updateUser) {
        return res.status(200).json({ success: true, updateUser });
      }

      return res.status(404).json({ success: false, message: "Something went wrong" });
    } catch (err) {
      next(err);
    }
  };
}

// Helper Functions
function exclude(user, ...keys) {
  keys.forEach((key) => {
    delete user[key];
  });
  return user;
}

module.exports = new UserController();