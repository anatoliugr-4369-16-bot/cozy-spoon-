const { send, fail, text } = require('../utils/http');
const Review = require('../models/Review');

exports.createReview = async (req, res, body) => {
  try {
    const customerName = text(body.customerName, 100);
    const comment = text(body.comment, 1000);
    const rating = Number(body.rating);

    if (!customerName || !comment || !Number.isInteger(rating) || rating < 1 || rating > 5) {
      return send(res, 400, { error: 'customerName, comment and a rating from 1 to 5 are required' });
    }

    const review = await Review.create({ customerName, rating, comment });
    send(res, 201, review);
  } catch (err) {
    fail(res, 'Create review error:', err);
  }
};

exports.getAllReviews = async (req, res) => {
  try {
    const reviews = await Review.find().sort({ createdAt: -1 });
    
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(reviews));
    
  } catch (err) {
    fail(res, 'Get reviews error:', err);
  }
};

exports.deleteReview = async (req, res, id) => {
  try {
    if (!id) {
      res.writeHead(400, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ 
        message: "Review ID is required" 
      }));
    }
    
    const review = await Review.findByIdAndDelete(id);
    
    if (!review) {
      res.writeHead(404, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ 
        message: "Review not found" 
      }));
    }
    
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ 
      message: "Review deleted successfully" 
    }));
    
  } catch (err) {
    fail(res, 'Delete review error:', err);
  }
};