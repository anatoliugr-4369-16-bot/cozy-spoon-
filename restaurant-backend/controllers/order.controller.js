const { send, fail, text } = require('../utils/http');
const mongoose = require('mongoose');
const Order = require('../models/Order');
const MenuItem = require('../models/MenuItem');

const DELIVERY_FEE = 30; // ETB, keep in step with app/order/page.tsx

exports.createOrder = async (req, res, body) => {
  try {
    const customerName = text(body.customerName, 100);
    const phone = text(body.phone, 30);
    const address = text(body.address, 300);
    const { items } = body;

    if (!customerName || !phone || !address) {
      return send(res, 400, { error: 'customerName, phone and address are required' });
    }

    const validItems =
      Array.isArray(items) &&
      items.length > 0 &&
      items.length <= 50 &&
      items.every(
        (i) =>
          i &&
          typeof i.menuItem === 'string' &&
          mongoose.isValidObjectId(i.menuItem) &&
          Number.isInteger(i.quantity) &&
          i.quantity >= 1 &&
          i.quantity <= 100,
      );
    if (!validItems) {
      return send(res, 400, { error: 'Items must list menu items with a quantity from 1 to 100' });
    }

    // Prices and total come from the database, never from the browser
    const menu = await MenuItem.find({
      _id: { $in: items.map((i) => i.menuItem) },
      available: true,
    }).select('price');
    const prices = new Map(menu.map((m) => [String(m._id), m.price]));

    if (!items.every((i) => prices.has(i.menuItem))) {
      return send(res, 400, { error: 'An item in your order is not available' });
    }

    const orderItems = items.map((i) => ({
      menuItem: i.menuItem,
      quantity: i.quantity,
      price: prices.get(i.menuItem),
    }));
    // The order page sends "Pickup" (plus optional notes) as the address for pickups
    const isPickup = address === 'Pickup' || address.startsWith('Pickup (Notes:');
    const subtotal = orderItems.reduce((sum, i) => sum + i.price * i.quantity, 0);
    const totalAmount = subtotal + (isPickup ? 0 : DELIVERY_FEE);

    const order = await Order.create({
      customerName,
      phone,
      address,
      items: orderItems,
      totalAmount,
      status: 'pending',
    });
    send(res, 201, order);
  } catch (err) {
    fail(res, 'Create order error:', err);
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
    fail(res, 'Get orders error:', err);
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
    fail(res, 'Update order status error:', err);
  }
};