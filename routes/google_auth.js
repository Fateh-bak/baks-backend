const express = require("express");
const passport = require("../config/passport");
const { CatalogueServices, UserServices } = require("../services"); // Import services
const GoogleRouter = express.Router();

// Add the exclude helper function
function exclude(user, ...keys) {
  const userCopy = { ...user };
  keys.forEach((key) => {
    delete userCopy[key];
  });
  return userCopy;
}

// Step 1: Redirect user to Google login
GoogleRouter.get(
  "/google",
  passport.authenticate("google", { scope: ["profile", "email"] })
);

// Step 2: Callback after Google login
GoogleRouter.get(
  "/google/callback",
  passport.authenticate("google", { 
    failureRedirect: "http://localhost:3000/?login=error" 
  }),
  async (req, res) => {
    try {

      let user = req.user;
      
      // Check if this is a new user (you might need to adjust this logic based on your Passport strategy)
      // If the user was just created or doesn't have an abonnement, assign one
      const existingUser = await UserServices.getuserbyidoremail(user.email);
      
      if (existingUser && !existingUser.abonnement[0]) {
        // User exists but doesn't have a subscription, assign demo subscription
        const demoId = await CatalogueServices.getDemoid("demo");
        
        if (demoId?.id) {
          const currentYear = 2100;
          const expirationDate = new Date(currentYear, 10, 1); // Month is zero-based, so 10 represents November
          
          // Create abonnement for existing user
          await UserServices.updateuser(existingUser.id, {
            abonnement: {
              create: {
                expirationDate: expirationDate,
                catalogueId: demoId.id
              }
            }
          });
          
          // Refresh user data to include the new abonnement
          user = await UserServices.getuserbyidoremail(user.email);
        }
      }

      // Remove sensitive data
      let safeUser = exclude(user, 'password', '__v', 'hash');
      safeUser = { ...safeUser, user_id: user.id };
      
      req.session.auth = { user };

      // Encode user data as base64 (simple encoding, not encryption)
      const userData = Buffer.from(JSON.stringify(safeUser)).toString('base64');

      // Redirect with encoded user data
      res.redirect(`http://localhost:3000/?login=success&user=${encodeURIComponent(userData)}`);
    } catch (error) {
      res.redirect("http://localhost:3000/?login=error");
    }
  }
);

// Step 3: Logout
GoogleRouter.get("/logout", (req, res) => {
  req.logout(() => {
    req.session.destroy();
    res.redirect("/");
  });
});

module.exports = GoogleRouter;