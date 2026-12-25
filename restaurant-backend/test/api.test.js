// API tests with the database stubbed out. Run: npm test
const test = require("node:test");
const assert = require("node:assert");
const mongoose = require("mongoose");

process.env.JWT_SECRET = "test-secret-".padEnd(48, "x");
process.env.PORT = "5099";

const Admin = require("../models/Admin");
const MenuItem = require("../models/MenuItem");
const Order = require("../models/Order");
const Review = require("../models/Review");
const Contact = require("../models/Contact");

const ADMIN_ID = "507f1f77bcf86cd799439011";
const ITEM_ID = "507f1f77bcf86cd799439012";
let tokenVersion = 0;
let lastUpdate;

mongoose.connect = async () => ({ connection: { host: "stub" } });
const query = (value) => ({
  sort() { return this; },
  select() { return this; },
  populate() { return this; },
  then: (ok, no) => Promise.resolve(value).then(ok, no),
});
const validated = (Model) => async (data) => {
  const doc = new Model(data);
  await doc.validate();
  return doc;
};

Admin.findOne = async ({ username }) =>
  username === "boss"
    ? { _id: ADMIN_ID, username, tokenVersion, matchPassword: async (p) => p === "correct-horse-battery" }
    : null;
Admin.findById = () => query({ username: "boss", tokenVersion });
Admin.updateOne = async () => { tokenVersion += 1; };
for (const Model of [MenuItem, Order, Review, Contact]) {
  Model.find = () => query([]);
  Model.create = validated(Model);
  Model.findByIdAndDelete = async () => ({});
}
MenuItem.find = () => query([{ _id: ITEM_ID, price: 250 }]);
MenuItem.findByIdAndUpdate = async (id, update) => { lastUpdate = update; return {}; };
Order.findByIdAndUpdate = () => query({});

const http = require("http");
let server;
const create = http.createServer;
http.createServer = (handler) => (server = create(handler));
console.log = () => {};
console.error = () => {};
require("../server");

const BASE = "http://localhost:5099";
const call = async (method, path, { body, token, raw, headers = {} } = {}) => {
  const res = await fetch(BASE + path, {
    method,
    headers: { ...headers, ...(token && { Authorization: `Bearer ${token}` }) },
    body: raw ?? (body && JSON.stringify(body)),
  });
  return { status: res.status, headers: res.headers, data: await res.json().catch(() => null) };
};
const login = () =>
  call("POST", "/api/auth/login", { body: { username: "boss", password: "correct-horse-battery" } });

const ADMIN_ROUTES = [
  ["GET", "/api/menu/admin"],
  ["POST", "/api/menu"],
  ["PUT", `/api/menu/${ITEM_ID}`],
  ["DELETE", `/api/menu/${ITEM_ID}`],
  ["GET", "/api/orders"],
  ["PUT", `/api/orders/${ITEM_ID}`],
  ["PATCH", `/api/orders/${ITEM_ID}`],
  ["DELETE", `/api/reviews/${ITEM_ID}`],
  ["GET", "/api/contact"],
  ["GET", "/api/auth/me"],
  ["POST", "/api/auth/logout"],
];

test.after(() => server.close());

test("admin routes reject anonymous, forged and non-admin requests", async () => {
  const jwt = require("jsonwebtoken");
  const forged = jwt.sign({ id: ADMIN_ID, isAdmin: true }, "supersecretkey12345");
  const user = jwt.sign({ id: ADMIN_ID, isAdmin: false }, process.env.JWT_SECRET);
  for (const [method, path] of ADMIN_ROUTES) {
    assert.equal((await call(method, path)).status, 401, `${method} ${path}`);
    assert.equal((await call(method, path, { token: forged })).status, 401, `${method} ${path}`);
    assert.equal((await call(method, path, { token: user })).status, 403, `${method} ${path}`);
  }
});

test("login, admin access, then logout revokes the token", async () => {
  const injected = await call("POST", "/api/auth/login", {
    body: { username: { $ne: null }, password: "x" },
  });
  assert.equal(injected.status, 400);

  const { status, data } = await login();
  assert.equal(status, 200);
  for (const [method, path] of ADMIN_ROUTES.filter(([, p]) => !p.includes("logout"))) {
    const body = { name: "Tibs", description: "Beef", price: 300, status: "ready" };
    const res = await call(method, path, { token: data.token, body: method === "GET" ? undefined : body });
    assert.ok(res.status < 300, `${method} ${path} gave ${res.status}`);
  }
  assert.equal((await call("POST", "/api/auth/logout", { token: data.token })).status, 200);
  assert.equal((await call("GET", "/api/orders", { token: data.token })).status, 401);
});

test("menu update ignores unknown fields and rejects unsafe values", async () => {
  const { data } = await login();
  const path = `/api/menu/${ITEM_ID}`;
  await call("PUT", path, { token: data.token, body: { price: 10, createdAt: "1990-01-01", $rename: {} } });
  assert.deepEqual(lastUpdate, { $set: { price: 10 } });
  const bad = await call("PUT", path, { token: data.token, body: { image: "javascript:alert(1)" } });
  assert.equal(bad.status, 400);
});

test("order totals are calculated by the server", async () => {
  const order = { customerName: "A", phone: "0911", address: "Bole", totalAmount: 1,
    items: [{ menuItem: ITEM_ID, quantity: 2, price: 1 }] };
  const { status, data } = await call("POST", "/api/orders", { body: order });
  assert.equal(status, 201);
  assert.equal(data.totalAmount, 530); // 2 x 250 + delivery fee
  const pickup = await call("POST", "/api/orders", { body: { ...order, address: "Pickup" } });
  assert.equal(pickup.data.totalAmount, 500);
});

test("public routes validate input", async () => {
  assert.equal((await call("GET", "/api/menu")).status, 200);
  assert.equal((await call("GET", "/api/reviews")).status, 200);
  assert.equal((await call("POST", "/api/reviews", { body: { customerName: "A", rating: 5, comment: "Great" } })).status, 201);
  assert.equal((await call("POST", "/api/reviews", { body: { customerName: "A", rating: 9, comment: "x" } })).status, 400);
  assert.equal((await call("POST", "/api/contact", { body: { name: "A", email: "a@b.co", message: "Hi" } })).status, 201);
  assert.equal((await call("POST", "/api/contact", { raw: "null" })).status, 400);
  assert.equal((await call("POST", "/api/contact", { raw: "x".repeat(200000) })).status, 413);
});

test("CORS only allows the website, and login is rate limited", async () => {
  const evil = await call("GET", "/api/menu", { headers: { Origin: "https://evil.example" } });
  assert.equal(evil.headers.get("access-control-allow-origin"), null);
  let last;
  for (let i = 0; i < 6; i++) last = await login();
  assert.equal(last.status, 429);
});
