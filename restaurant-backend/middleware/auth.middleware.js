const mongoose = require('mongoose');
const Admin = require('../models/Admin');
const { verifyToken } = require('../utils/jwt');

// Returns { user } for a valid admin session, otherwise { status, error }.
// The admin is re-read from the database so deleted or logged-out sessions stop working.
exports.authenticate = async (req) => {
  const header = req.headers['authorization'];
  const token = header && header.startsWith('Bearer ') ? header.slice(7) : null;
  const payload = token ? verifyToken(token) : null;

  if (!payload || !mongoose.isValidObjectId(payload.id)) {
    return { status: 401, error: 'Authentication required' };
  }
  if (payload.isAdmin !== true) {
    return { status: 403, error: 'Admin access required' };
  }

  const admin = await Admin.findById(payload.id).select('username tokenVersion');
  if (!admin || (admin.tokenVersion || 0) !== (payload.v || 0)) {
    return { status: 401, error: 'Session expired, please sign in again' };
  }

  return { user: { id: payload.id, username: admin.username, isAdmin: true } };
};
