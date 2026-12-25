const { send, fail, text } = require('../utils/http');
const MenuItem = require('../models/MenuItem');

exports.getAllMenuItems = async (req, res) => {
  try {
    const items = await MenuItem.find({ available: true }).sort({ createdAt: -1 });
    
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(items));
    
  } catch (err) {
    fail(res, 'Get menu items error:', err);
  }
};

exports.getAllMenuItemsAdmin = async (req, res) => {
  try {
    const items = await MenuItem.find().sort({ createdAt: -1 });
    
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(items));
    
  } catch (err) {
    fail(res, 'Get admin menu items error:', err);
  }
};

// Copies only known fields from the request; returns null if any is invalid
function pickMenuFields(body) {
  const data = {};
  for (const [key, max] of [['name', 100], ['description', 500]]) {
    if (body[key] !== undefined) {
      data[key] = text(body[key], max);
      if (!data[key]) return null;
    }
  }
  if (body.price !== undefined) {
    const price = parseFloat(body.price);
    if (!Number.isFinite(price) || price < 0 || price > 1000000) return null;
    data.price = price;
  }
  if (body.category !== undefined) {
    if (typeof body.category !== 'string') return null;
    data.category = body.category || 'Other';
  }
  if (body.image !== undefined) {
    if (typeof body.image !== 'string' || body.image.length > 500) return null;
    // Site paths and http(s) links only (no javascript: or data: URLs)
    if (body.image && !/^(https?:\/\/|\/(?!\/))/i.test(body.image)) return null;
    data.image = body.image;
  }
  if (body.available !== undefined) {
    if (typeof body.available !== 'boolean') return null;
    data.available = body.available;
  }
  return data;
}

exports.createMenuItem = async (req, res, body) => {
  try {
    const data = pickMenuFields(body);
    if (!data || !data.name || !data.description || data.price === undefined) {
      return send(res, 400, { error: 'A valid name, description and price are required' });
    }

    const item = await MenuItem.create(data);
    send(res, 201, item);
  } catch (err) {
    fail(res, 'Create menu item error:', err);
  }
};

exports.updateMenuItem = async (req, res, id, body) => {
  try {
    const data = pickMenuFields(body);
    if (!id || !data || Object.keys(data).length === 0) {
      return send(res, 400, { message: 'Nothing valid to update' });
    }

    const item = await MenuItem.findByIdAndUpdate(
      id,
      { $set: data },
      { new: true, runValidators: true },
    );
    if (!item) return send(res, 404, { message: 'Menu item not found' });
    send(res, 200, item);
  } catch (err) {
    fail(res, 'Update menu item error:', err);
  }
};

exports.deleteMenuItem = async (req, res, id) => {
  try {
    if (!id) {
      res.writeHead(400, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ 
        message: "Item ID is required" 
      }));
    }
    
    const item = await MenuItem.findByIdAndDelete(id);
    
    if (!item) {
      res.writeHead(404, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ 
        message: "Menu item not found" 
      }));
    }
    
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ 
      message: "Menu item deleted successfully" 
    }));
    
  } catch (err) {
    fail(res, 'Delete menu item error:', err);
  }
};