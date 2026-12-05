const jwt = require('jsonwebtoken');
const rateLimit = require('express-rate-limit');

const cookieOptions = {
  httpOnly: true,
  sameSite: 'strict',
  secure: process.env.NODE_ENV === 'production',
  maxAge: 8 * 60 * 60 * 1000,
};

const setAuthCookie = () => ({ ...cookieOptions });
const clearAuthCookie = () => ({ ...cookieOptions, maxAge: 0 });

const generateToken = (admin) => {
  return jwt.sign(
    {
      id: admin.id,
      email: admin.email,
      role: 'admin',
    },
    process.env.JWT_SECRET,
    { expiresIn: '8h' }
  );
};

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many login attempts. Please try again later.' },
  skipSuccessfulRequests: false,
});

const requireAdmin = (req, res, next) => {
  const token = req.cookies?.jwt;

  if (!token) {
    return res.status(401).json({ message: 'Authentication required.' });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    if (payload.role !== 'admin') {
      res.clearCookie('jwt', clearAuthCookie());
      return res.status(403).json({ message: 'Administrator access required.' });
    }

    req.admin = payload;
    return next();
  } catch (error) {
    res.clearCookie('jwt', clearAuthCookie());
    return res.status(401).json({ message: 'Session expired or invalid. Please log in again.' });
  }
};

module.exports = {
  cookieOptions,
  setAuthCookie,
  clearAuthCookie,
  generateToken,
  requireAdmin,
  loginLimiter,
};
