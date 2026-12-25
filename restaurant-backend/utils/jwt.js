const jwt = require("jsonwebtoken");

const SECRET = process.env.JWT_SECRET;

// Fail fast: a missing or weak secret would let anyone forge an admin token
if (!SECRET || SECRET.length < 32) {
  console.error("JWT_SECRET must be set in .env and be at least 32 characters");
  process.exit(1);
}

exports.signToken = (payload, expiresIn = "1d") => {
  return jwt.sign(payload, SECRET, { expiresIn, algorithm: "HS256" });
};

exports.verifyToken = (token) => {
  try {
    return jwt.verify(token, SECRET, { algorithms: ["HS256"] });
  } catch (err) {
    return null;
  }
};
