// Native logic: Check the user object already attached to req in server.node.js
exports.isAdmin = (req) => {
  return req.user && req.user.isAdmin === true;
};