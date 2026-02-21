const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'zeya_ultra_secure_secret_key_2024';

const auth = (req, res, next) => {
    const token = req.header('x-auth-token');
    if (!token) return res.status(401).json({ msg: 'No token, authorization denied' });

    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        req.user = decoded;
        next();
    } catch (e) {
        res.status(400).json({ msg: 'Token is not valid' });
    }
};

const adminAuth = (req, res, next) => {
    // Check if user exists and is admin
    // Note: req.user is set by the auth middleware
    if (req.user && req.user.role === 'admin') {
        next();
    } else {
        res.status(403).json({ msg: 'Access denied. Admin only.' });
    }
};

module.exports = { auth, adminAuth };