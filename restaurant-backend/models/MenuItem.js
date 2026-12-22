const mongoose = require("mongoose");

const menuItemSchema = new mongoose.Schema(
  {
    name: { 
      type: String, 
      required: true, 
      trim: true 
    },
    description: { 
      type: String, 
      required: true,
      trim: true 
    },
    price: { 
      type: Number, 
      required: true, 
      min: 0 
    },
    category: {
      type: String,
      enum: ["Ethiopian", "International", "Drinks", "Fasting", "Other"],
      default: "Other",
    },
    image: { 
      type: String,
      default: "" 
    },
    available: { 
      type: Boolean, 
      default: true 
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("MenuItem", menuItemSchema);