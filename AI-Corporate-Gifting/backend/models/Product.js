const mongoose = require("mongoose");
const productSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  category: { type: String, required: true },
  price: { type: Number, required: true, min: 0 },
  ecoScore: { type: Number, min: 0, max: 100, default: 50 },
  occasion: [String],
  description: String,
  image: String,
  stock: { type: Number, default: 0, min: 0 },
  active: { type: Boolean, default: true }
}, { timestamps: true });
module.exports = mongoose.model("Product", productSchema);
