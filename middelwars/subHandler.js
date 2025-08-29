
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// Middleware to check subscription
const subHandler = async (req, res, next) => {
    try {
      const { abonnementId } = req.body;
      const  user = req.session?.auth?.user;
      const subscription = await prisma.abonnement.findFirst({
        where: {
          userId: user.id,
          expirationDate: {
            gt: new Date() // Check if expiration date is greater than today
          }
        }
      });
      if (!subscription) {
        return res.status(403).json({ error: 'Subscription not found or expired' });
      }
  
      return next();
    } catch (error) {
      return res.status(500).json({ error: 'Internal Server Error' });
    }
  };


  module.exports = subHandler
