const Admin = require('../models/Admin');
const { signToken } = require('../utils/jwt');

exports.login = async (req, res, body) => {
  try {
    const { username, password } = body;
    
    // Validate input
    if (!username || !password) {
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
      isAdmin: true 
    });

    res.writeHead(200, { 
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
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
      message: "Server error",
      error: err.message 
    }));
  }
};