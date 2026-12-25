const dns = require("dns");
require("dotenv").config();
// Optional DNS override for Atlas SRV URIs, e.g. DNS_SERVERS=8.8.8.8,8.8.4.4
if (process.env.DNS_SERVERS) {
  dns.setServers(process.env.DNS_SERVERS.split(","));
}
const http = require("http");
const url = require("url");

// Import database connection
const connectDB = require("./db");
connectDB();

// Import auth middleware
const { authenticate } = require("./middleware/auth.middleware");

// Import controllers
const menuController = require("./controllers/menu.controller");
const orderController = require("./controllers/order.controller");
const reviewController = require("./controllers/review.controller");
const contactController = require("./controllers/contact.controller");
const authController = require("./controllers/auth.controller");

// Helper to parse JSON request bodies
function parseBody(req, callback) {
  let body = "";
  req.on("data", (chunk) => {
    body += chunk;
  });
  req.on("end", () => {
    try {
      if (body) {
        callback(JSON.parse(body));
      } else {
        callback({});
      }
    } catch (error) {
      console.error("Error parsing JSON:", error);
      callback(null);
    }
  });
}

// Sends 401/403 and returns null unless the request comes from a live admin session
async function requireAdmin(req, res) {
  try {
    const { user, status, error } = await authenticate(req);
    if (user) {
      req.user = user;
      return user;
    }
    res.writeHead(status, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ error }));
  } catch (err) {
    console.error("Auth error:", err);
    res.writeHead(500, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ error: "Server error" }));
  }
  return null;
}

// Logic to determine if a route needs Admin access
function isProtected(path, method) {
  // Public GET routes
  if (method === "GET" && (path === "/api/menu" || path === "/api/reviews")) {
    return false;
  }
  // Public POST routes (Orders, Contact, and Reviews)
  if (
    method === "POST" &&
    (path === "/api/orders" ||
      path === "/api/contact" ||
      path === "/api/reviews")
  ) {
    return false;
  }
  // Auth login is public
  if (path === "/api/auth/login") {
    return false;
  }
  // All other routes are protected
  return true;
}

const server = http.createServer(async (req, res) => {
  const parsedUrl = url.parse(req.url, true);
  const method = req.method;
  const path = parsedUrl.pathname;

  // Debug logging for menu admin route
  if (path && path.includes("menu")) {
    console.log("🔍 Menu route request:", method, path);
  }

  // 1. CORS Headers
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader(
    "Access-Control-Allow-Methods",
    "GET, POST, PUT, PATCH, DELETE, OPTIONS",
  );
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");

  // Handle OPTIONS preflight requests
  if (method === "OPTIONS") {
    res.writeHead(204);
    return res.end();
  }

  // 2. Auth Route - must come before protection check
  if (method === "POST" && path === "/api/auth/login") {
    return parseBody(req, (body) => {
      authController.login(req, res, body);
    });
  }

  // 3. Menu Routes - Check admin route FIRST before general protection
  // Handle both with and without trailing slash
  const normalizedPath =
    path.endsWith("/") && path.length > 1 ? path.slice(0, -1) : path;
  if (normalizedPath === "/api/menu/admin" && method === "GET") {
    // This route requires admin authentication
    const user = await requireAdmin(req, res);
    if (!user) return;

    console.log("✅ Admin menu route hit:", path, method);
    return menuController.getAllMenuItemsAdmin(req, res);
  }

  // 4. Protection Logic for other routes
  if (isProtected(path, method)) {
    const user = await requireAdmin(req, res);
    if (!user) return;
  }

  if (path === "/api/auth/me" && method === "GET") {
    res.writeHead(200, { "Content-Type": "application/json" });
    return res.end(JSON.stringify({ user: req.user }));
  }

  if (path === "/api/auth/logout" && method === "POST") {
    return authController.logout(req, res);
  }

  // Check PUT and DELETE before the general /api/menu route to avoid conflicts
  if (path.startsWith("/api/menu/") && method === "PUT") {
    const id = path.split("/")[3];
    // Skip if it's the admin route
    if (id === "admin") {
      res.writeHead(404, { "Content-Type": "application/json" });
      return res.end(JSON.stringify({ error: "Route not found" }));
    }
    return parseBody(req, (body) => {
      menuController.updateMenuItem(req, res, id, body);
    });
  }

  if (path.startsWith("/api/menu/") && method === "DELETE") {
    const id = path.split("/")[3];
    // Skip if it's the admin route
    if (id === "admin") {
      res.writeHead(404, { "Content-Type": "application/json" });
      return res.end(JSON.stringify({ error: "Route not found" }));
    }
    return menuController.deleteMenuItem(req, res, id);
  }

  if (path === "/api/menu" && method === "GET") {
    return menuController.getAllMenuItems(req, res);
  }

  if (path === "/api/menu" && method === "POST") {
    return parseBody(req, (body) => {
      menuController.createMenuItem(req, res, body);
    });
  }

  // 5. Orders Routes
  if (path === "/api/orders" && method === "GET") {
    return orderController.getAllOrders(req, res);
  }

  if (path === "/api/orders" && method === "POST") {
    return parseBody(req, (body) => {
      orderController.createOrder(req, res, body);
    });
  }

  if (
    path.startsWith("/api/orders/") &&
    (method === "PUT" || method === "PATCH")
  ) {
    const id = path.split("/")[3];
    return parseBody(req, (body) => {
      orderController.updateOrderStatus(req, res, id, body);
    });
  }

  // 6. Reviews Routes
  if (path === "/api/reviews" && method === "GET") {
    return reviewController.getAllReviews(req, res);
  }

  if (path === "/api/reviews" && method === "POST") {
    return parseBody(req, (body) => {
      reviewController.createReview(req, res, body);
    });
  }

  if (path.startsWith("/api/reviews/") && method === "DELETE") {
    const id = path.split("/")[3];
    return reviewController.deleteReview(req, res, id);
  }

  // 7. Contact Routes
  if (path === "/api/contact" && method === "GET") {
    return contactController.getAllContacts(req, res);
  }

  if (path === "/api/contact" && method === "POST") {
    return parseBody(req, (body) => {
      contactController.createContact(req, res, body);
    });
  }

  // 404 - Route not found
  console.log("❌ Route not found:", method, path);
  res.writeHead(404, { "Content-Type": "application/json" });
  res.end(JSON.stringify({ error: "Route not found" }));
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`✅ Pure Node.js server running on port ${PORT}`);
});
