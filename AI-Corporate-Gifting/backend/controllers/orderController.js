const Order = require("../models/Order");
const Product = require("../models/Product");

exports.createOrder = async (req, res) => {
  try {
    const { items, quantity = 1, company = "", occasion = "" } = req.body;
    if (!Array.isArray(items) || !items.length || !Number.isInteger(Number(quantity)) || Number(quantity) < 1)
      return res.status(400).json({ message: "Add at least one item and a valid bulk quantity." });
    const lines = [];
    for (const line of items) {
      const product = await Product.findById(line.productId);
      if (!product || !product.active) return res.status(400).json({ message: "A selected product is unavailable." });
      const count = Number(line.count || 1);
      if (!Number.isInteger(count) || count < 1) return res.status(400).json({ message: "Item count must be a positive integer." });
      lines.push({ product: product._id, productName: product.name, unitPrice: product.price, count });
    }
    const subtotal = lines.reduce((sum, x) => sum + x.unitPrice * x.count, 0) * Number(quantity);
    const packaging = Math.round(subtotal * 0.05);
    const shipping = subtotal >= 10000 ? 0 : 500;
    const gstEstimate = Math.round((subtotal + packaging + shipping) * 0.18);
    const order = await Order.create({
      customer: req.user._id, items: lines, quantity: Number(quantity), company, occasion,
      subtotal, packaging, shipping, gstEstimate, grandTotal: subtotal + packaging + shipping + gstEstimate
    });
    return res.status(201).json(order);
  } catch (error) { return res.status(500).json({ message: error.message }); }
};
exports.myOrders = async (req, res) => {
  const orders = await Order.find({ customer: req.user._id }).sort({ createdAt: -1 });
  return res.json(orders);
};
exports.allOrders = async (_req, res) => res.json(await Order.find().populate("customer", "name email").sort({ createdAt: -1 }));
exports.updateStatus = async (req, res) => {
  const allowed = ["pending", "confirmed", "processing", "shipped", "delivered", "cancelled"];
  if (!allowed.includes(req.body.status)) return res.status(400).json({ message: "Invalid order status." });
  const order = await Order.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true });
  if (!order) return res.status(404).json({ message: "Order not found." });
  return res.json(order);
};
