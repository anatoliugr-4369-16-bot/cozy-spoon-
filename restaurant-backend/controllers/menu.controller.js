const MenuItem = require('../models/MenuItem');

exports.getAllMenuItems = async (req, res) => {
  try {
    const items = await MenuItem.find({ available: true }).sort({ createdAt: -1 });
    
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(items));
    
  } catch (err) {
    console.error('Get menu items error:', err);
    res.writeHead(500, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ 
      error: err.message 
    }));
  }
};

exports.getAllMenuItemsAdmin = async (req, res) => {
  try {
    const items = await MenuItem.find().sort({ createdAt: -1 });
    
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(items));
    
  } catch (err) {
    console.error('Get admin menu items error:', err);
    res.writeHead(500, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ 
      error: err.message 
    }));
  }
};

exports.createMenuItem = async (req, res, body) => {
  try {
    const { name, description, price, category, image, available } = body;
    
    // Validate required fields
    if (!name || !description || !price) {
      res.writeHead(400, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ 
        error: "Name, description, and price are required" 
      }));
    }
    
    const item = await MenuItem.create({
      name,
      description,
      price: parseFloat(price),
      category: category || 'Other',
      image: image || '',
      available: available !== undefined ? available : true
    });
    
    res.writeHead(201, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(item));
    
  } catch (err) {
    console.error('Create menu item error:', err);
    res.writeHead(500, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ 
      error: err.message 
    }));
  }
};

exports.updateMenuItem = async (req, res, id, body) => {
  try {
    if (!id) {
      res.writeHead(400, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ 
        message: "Item ID is required" 
      }));
    }
    
    const item = await MenuItem.findByIdAndUpdate(
      id, 
      body, 
      { 
        new: true,
        runValidators: true 
      }
    );
    
    if (!item) {
      res.writeHead(404, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ 
        message: "Menu item not found" 
      }));
    }
    
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(item));
    
  } catch (err) {
    console.error('Update menu item error:', err);
    res.writeHead(500, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ 
      error: err.message 
    }));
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
    console.error('Delete menu item error:', err);
    res.writeHead(500, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ 
      error: err.message 
    }));
  }
};