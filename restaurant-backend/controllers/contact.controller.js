const Contact = require('../models/Contact');

exports.createContact = async (req, res, body) => {
  try {
    const { name, email, phone, message } = body;
    
    // Validate required fields
    if (!name || !email || !message) {
      res.writeHead(400, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ 
        error: "Name, email, and message are required" 
      }));
    }
    
    const contact = await Contact.create({
      name,
      email,
      phone: phone || '',
      message
    });
    
    res.writeHead(201, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ 
      message: "Message received successfully", 
      contact 
    }));
    
  } catch (err) {
    console.error('Create contact error:', err);
    res.writeHead(500, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ 
      error: err.message 
    }));
  }
};

exports.getAllContacts = async (req, res) => {
  try {
    const contacts = await Contact.find().sort({ createdAt: -1 });
    
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(contacts));
    
  } catch (err) {
    console.error('Get contacts error:', err);
    res.writeHead(500, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ 
      error: err.message 
    }));
  }
};