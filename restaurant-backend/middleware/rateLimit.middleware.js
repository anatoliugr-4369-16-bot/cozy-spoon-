// Simple in-memory limiter (per server process, resets on restart)
const hits = new Map();

const RULES = {
  "/api/auth/login": { max: 5, windowMs: 15 * 60 * 1000 },
  "/api/orders": { max: 20, windowMs: 15 * 60 * 1000 },
  "/api/reviews": { max: 5, windowMs: 15 * 60 * 1000 },
  "/api/contact": { max: 5, windowMs: 15 * 60 * 1000 },
};

function clientIp(req) {
  // Only trust X-Forwarded-For when running behind a known proxy (Render, etc.)
  const forwarded = process.env.TRUST_PROXY === "true" && req.headers["x-forwarded-for"];
  return forwarded ? forwarded.split(",").pop().trim() : req.socket.remoteAddress;
}

// Returns seconds to wait when the limit is exceeded, otherwise 0
exports.rateLimit = (req, path) => {
  const rule = req.method === "POST" && RULES[path];
  if (!rule) return 0;

  const now = Date.now();
  if (hits.size > 5000) {
    for (const [key, entry] of hits) if (entry.reset <= now) hits.delete(key);
  }

  const key = `${path}|${clientIp(req)}`;
  let entry = hits.get(key);
  if (!entry || entry.reset <= now) {
    entry = { count: 0, reset: now + rule.windowMs };
    hits.set(key, entry);
  }
  entry.count += 1;
  return entry.count > rule.max ? Math.ceil((entry.reset - now) / 1000) : 0;
};
