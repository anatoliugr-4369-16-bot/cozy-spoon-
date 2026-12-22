const Review = require('../models/Review');

exports.createReview = async (req, res, body) => {
  try {
    const { customerName, rating, comment } = body;
    
    // Validate required fields
    if (!customerName || !rating || !comment) {
      res.writeHead(400, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ 
        error: "customerName, rating, and comment are required" 
      }));
    }
    
    // Validate rating range
    if (rating < 1 || rating > 5) {
      res.writeHead(400, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ 
        error: "Rating must be between 1 and 5" 
      }));
    }
    
    const review = await Review.create({
      customerName,
      rating: parseInt(rating),
      comment
    });
    
    res.writeHead(201, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(review));
    
  } catch (err) {
    console.error('Create review error:', err);
    res.writeHead(500, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ 
      error: err.message 
    }));
  }
};

exports.getAllReviews = async (req, res) => {
  try {
    const reviews = await Review.find().sort({ createdAt: -1 });
    
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(reviews));
    
  } catch (err) {
    console.error('Get reviews error:', err);
    res.writeHead(500, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ 
      error: err.message 
    }));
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
    console.error('Delete review error:', err);
    res.writeHead(500, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ 
      error: err.message 
    }));
  }
};