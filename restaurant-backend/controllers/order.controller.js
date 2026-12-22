const Order = require('../models/Order');

exports.createOrder = async (req, res, body) => {
  try {
    const { customerName, phone, address, items, totalAmount } = body;
    
    // Validate required fields
    if (!customerName || !phone || !address || !items || !totalAmount) {
      res.writeHead(400, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ 
        error: "All fields are required: customerName, phone, address, items, totalAmount" 
      }));
    }
    
    // Validate items array
    if (!Array.isArray(items) || items.length === 0) {
      res.writeHead(400, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ 
        error: "Items must be a non-empty array" 
      }));
    }
    
    const order = await Order.create({
      customerName,
      phone,
      address,
      items,
      totalAmount: parseFloat(totalAmount),
      status: 'pending'
    });
    
    res.writeHead(201, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(order));
    
  } catch (err) {
    console.error('Create order error:', err);
    res.writeHead(500, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ 
      error: err.message 
    }));
  }
};

exports.getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .sort({ createdAt: -1 })
      .populate('items.menuItem', 'name price');
    
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(orders));
    
  } catch (err) {
    console.error('Get orders error:', err);
    res.writeHead(500, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ 
      error: err.message 
    }));
  }
};

exports.updateOrderStatus = async (req, res, id, body) => {
  try {
    const { status } = body;
    
    if (!id) {
      res.writeHead(400, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ 
        message: "Order ID is required" 
      }));
    }
    
    if (!status) {
      res.writeHead(400, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ 
        message: "Status is required" 
      }));
    }
    
    const validStatuses = ['pending', 'preparing', 'ready', 'delivered', 'cancelled'];
    if (!validStatuses.includes(status)) {
      res.writeHead(400, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ 
        message: "Invalid status value" 
      }));
    }
    
    const order = await Order.findByIdAndUpdate(
      id,
      { status },
      { new: true }
    ).populate('items.menuItem', 'name price');
    
    if (!order) {
      res.writeHead(404, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ 
        message: "Order not found" 
      }));
    }
    
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(order));
    
  } catch (err) {
    console.error('Update order status error:', err);
    res.writeHead(500, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ 
      error: err.message 
    }));
  }
};