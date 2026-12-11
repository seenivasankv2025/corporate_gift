const mongoose = require("mongoose");
const orderSchema = new mongoose.Schema({
  customer: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  items: [{
    product: { type: mongoose.Schema.Types.ObjectId, ref: "Product" },
    productName: String,
    unitPrice: Number,
    count: { type: Number, min: 1 }
  }],
  quantity: { type: Number, required: true, min: 1 },
  company: String,
  occasion: String,
  status: { type: String, enum: ["pending", "confirmed", "processing", "shipped", "delivered", "cancelled"], default: "pending" },
  subtotal: Number,
  packaging: Number,
  shipping: Number,
  gstEstimate: Number,
  grandTotal: Number
}, { timestamps: true });
module.exports = mongoose.model("Order", orderSchema);
