const fs = require("fs");
const path = require("path");
const mongoose = require("mongoose");
require("dotenv").config({ path: path.join(__dirname, ".env") });

const MenuItem = require("./models/MenuItem");
const Admin = require("./models/Admin");

async function loadMenuData() {
  const menuDataPath = path.join(
    __dirname,
    "..",
    "restaurant-frontend",
    "lib",
    "menu-data.js",
  );
  const source = fs.readFileSync(menuDataPath, "utf8");
  const match = source.match(/export const menuItems\s*=\s*(\[[\s\S]*?\n\])/);
  if (!match) {
    throw new Error("Could not parse menuItems from menu-data.js");
  }
  // Evaluate only the static array literal from our own project file
  const rawItems = Function(`"use strict"; return (${match[1]});`)();
  return rawItems.map((item) => {
    const parsedPrice =
      typeof item.price === "number"
        ? item.price
        : parseFloat(String(item.price).replace(/[^\d.]/g, ""));
    return {
      name: item.name,
      description: item.description,
      price: Number.isFinite(parsedPrice) ? parsedPrice : 0,
      category: item.category || "Other",
      image: item.image || "",
      available: true,
    };
  });
}

async function seed() {
  const uri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/restaurant";
  await mongoose.connect(uri);
  console.log(`✅ Connected to MongoDB: ${mongoose.connection.host}`);

  const items = await loadMenuData();
  let inserted = 0;
  let skipped = 0;

  for (const item of items) {
    const exists = await MenuItem.findOne({ name: item.name });
    if (exists) {
      skipped++;
      continue;
    }
    await MenuItem.create(item);
    inserted++;
  }
  console.log(`🍽️  Menu items seeded: ${inserted} inserted, ${skipped} already existed`);

  const existingAdmin = await Admin.findOne({ username: "admin" });
  if (existingAdmin) {
    console.log("ℹ️  Admin user 'admin' already exists");
  } else {
    await Admin.create({ username: "admin", password: "admin123" });
    console.log("✅ Admin user created (username: admin, password: admin123)");
  }

  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error("❌ Seed failed:", err);
  process.exit(1);
});
