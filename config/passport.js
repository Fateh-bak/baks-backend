const passport = require("passport");
const GoogleStrategy = require("passport-google-oauth20").Strategy;
const { UserServices } = require("../services"); // your existing service layer

passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID,       // from Google Cloud Console
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL: process.env.GOOGLE_CALLBACK_URL,        // must match in Google Console
    },
    async (accessToken, refreshToken, profile, done) => {
      try {
        // 1. Check if user already exists
        let user = await UserServices.getuserbyidoremail(profile.emails[0].value);

        if (!user) {
          // 2. Create a new user if not exists
          user = await UserServices.createuser({
            email: profile.emails[0].value,
            username: profile.displayName,
            role: "USER",
            googleId: profile.id,
            inscriptionDate: new Date(),
          });
        }

        return done(null, user);
      } catch (err) {
        return done(err, null);
      }
    }
  )
);

// Save user into session
passport.serializeUser((user, done) => {
  done(null, user.id);
});

// Retrieve user from session
passport.deserializeUser(async (id, done) => {
  try {
    const user = await UserServices.getuserbyidoremail(id);
    done(null, user);
  } catch (err) {
    done(err, null);
  }
});

module.exports = passport;
