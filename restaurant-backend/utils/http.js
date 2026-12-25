const MAX_BODY = 100 * 1024; // 100 KB

exports.send = (res, status, data) => {
  res.writeHead(status, { "Content-Type": "application/json" });
  res.end(JSON.stringify(data));
};

// Calls back with a plain JSON object, or answers 400/413 itself
exports.parseBody = (req, res, callback) => {
  const chunks = [];
  let size = 0;
  req.on("data", (chunk) => {
    size += chunk.length;
    if (size <= MAX_BODY) chunks.push(chunk);
  });
  req.on("end", () => {
    if (size > MAX_BODY) return exports.send(res, 413, { error: "Request too large" });
    let body;
    try {
      body = size ? JSON.parse(Buffer.concat(chunks).toString("utf8")) : {};
    } catch (error) {
      body = null;
    }
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return exports.send(res, 400, { error: "Invalid JSON body" });
    }
    callback(body);
  });
};

// Logs the detail on the server, returns a safe message to the client
exports.fail = (res, label, err) => {
  console.error(label, err);
  if (err.name === "ValidationError" || err.name === "CastError") {
    return exports.send(res, 400, { error: "Invalid input" });
  }
  exports.send(res, 500, { error: "Server error" });
};

// Trimmed string of 1..max characters, otherwise null
exports.text = (value, max) => {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed && trimmed.length <= max ? trimmed : null;
};
