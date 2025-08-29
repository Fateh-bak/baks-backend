

// Middleware to check user ID
const authHandler = async (req, res, next) => {
    try {
      const user  = req.session?.auth?.user;
      if (!user) {
        return res.status(403).json({ error: 'Unauthorized' });
      }
      
      return next();
    } catch (error) {
      return res.status(500).json({ error: 'Internal Server Error' });
    }
  };

  
module.exports = authHandler  