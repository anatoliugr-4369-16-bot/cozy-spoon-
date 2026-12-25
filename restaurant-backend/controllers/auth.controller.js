const Admin = require('../models/Admin');
const { signToken } = require('../utils/jwt');

exports.login = async (req, res, body) => {
  try {
    const { username, password } = body;
    
    // Validate input
    // Strings only: blocks query injection such as {"username": {"$ne": null}}
    if (
      typeof username !== 'string' ||
      typeof password !== 'string' ||
      !username ||
      !password ||
      username.length > 64 ||
      password.length > 128
    ) {
      res.writeHead(400, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ 
        message: "Username and password are required" 
      }));
    }

    // Find admin
    const admin = await Admin.findOne({ username });
    if (!admin) {
      res.writeHead(401, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ 
        message: "Invalid credentials" 
      }));
    }

    // Check password
    const isMatch = await admin.matchPassword(password);
    if (!isMatch) {
      res.writeHead(401, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ 
        message: "Invalid credentials" 
      }));
    }

    // Create token with admin data
    const token = signToken({ 
      id: admin._id.toString(), 
      username: admin.username,
      isAdmin: true,
      v: admin.tokenVersion || 0
    });

    res.writeHead(200, { 
      'Content-Type': 'application/json'
    });
    res.end(JSON.stringify({ 
      success: true,
      token,
      user: {
        id: admin._id,
        username: admin.username,
        isAdmin: true
      }
    }));
    
  } catch (err) {
    console.error('Login error:', err);
    res.writeHead(500, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ 
      message: "Server error"
    }));
  }
};

// Ends every active session for this admin
exports.logout = async (req, res) => {
  try {
    await Admin.updateOne({ _id: req.user.id }, { $inc: { tokenVersion: 1 } });
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ success: true }));
  } catch (err) {
    console.error('Logout error:', err);
    res.writeHead(500, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ message: 'Server error' }));
  }
};
