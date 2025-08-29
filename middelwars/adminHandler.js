// Middleware to check user role
const adminHandler = async (req, res, next) => {
    try {
        const { user } = req.session.auth;
        
        // Check if user exists and has one of the allowed roles
        if (!user || !['ADMIN', 'MODERATOR', 'WORKER'].includes(user.role)) {
            return res.status(403).json({ error: 'Unauthorized' });
        }
        
        next();
    } catch (error) {
        console.error('Admin middleware error:', error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
};

module.exports = adminHandler;