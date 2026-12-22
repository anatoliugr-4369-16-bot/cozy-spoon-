const jwt = require("jsonwebtoken");

const SECRET = process.env.JWT_SECRET || "supersecretkey12345";

exports.signToken = (payload, expiresIn = "1d") => {
  return jwt.sign(payload, SECRET, { expiresIn });
};

exports.verifyToken = (token) => {
  try {
    return jwt.verify(token, SECRET);
  } catch (err) {
    console.error("JWT verification error:", err.message);
    return null;
  }
};
