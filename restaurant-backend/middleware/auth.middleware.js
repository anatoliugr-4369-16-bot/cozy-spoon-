const { verifyToken } = require('../utils/jwt');

// Helper to extract and verify token in native http
exports.authenticate = (req) => {
  const auth = req.headers['authorization'] || req.headers['Authorization'];
  if (auth && auth.startsWith('Bearer ')) {
    const token = auth.slice(7);
    return verifyToken(token);
  }
  return null;
};