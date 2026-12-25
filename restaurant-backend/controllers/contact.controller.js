const { send, fail, text } = require('../utils/http');
const Contact = require('../models/Contact');

exports.createContact = async (req, res, body) => {
  try {
    const name = text(body.name, 100);
    const email = text(body.email, 254);
    const message = text(body.message, 2000);
    const phone = body.phone ? text(body.phone, 30) : '';

    if (!name || !email || !message || phone === null || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return send(res, 400, { error: 'A name, valid email and message are required' });
    }

    const contact = await Contact.create({ name, email, phone, message });
    send(res, 201, { message: 'Message received successfully', contact });
  } catch (err) {
    fail(res, 'Create contact error:', err);
  }
};

exports.getAllContacts = async (req, res) => {
  try {
    const contacts = await Contact.find().sort({ createdAt: -1 });
    
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(contacts));
    
  } catch (err) {
    fail(res, 'Get contacts error:', err);
  }
};