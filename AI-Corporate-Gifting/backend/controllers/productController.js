const Product = require("../models/Product");
const fs = require("fs");
const path = require("path");
const fallback = JSON.parse(fs.readFileSync(path.join(__dirname, "../data/products.json"), "utf8"));

exports.listProducts = async (req, res) => {
  try {
    const { category, maxPrice, occasion } = req.query;
    const filter = { active: true };
    if (category) filter.category = new RegExp(`^${category}$`, "i");
    if (maxPrice) filter.price = { $lte: Number(maxPrice) };
    if (occasion) filter.occasion = occasion;
    if (require("mongoose").connection.readyState === 1) {
      const items = await Product.find(filter).sort({ createdAt: -1 });
      if (items.length) return res.json(items);
    }
    let items = fallback;
    if (category) items = items.filter(p => p.category.toLowerCase() === category.toLowerCase());
    if (maxPrice) items = items.filter(p => p.price <= Number(maxPrice));
    if (occasion) items = items.filter(p => p.occasion.includes(occasion));
    return res.json(items);
  } catch (error) { return res.status(500).json({ message: error.message }); }
};
exports.createProduct = async (req, res) => {
  try {
    const product = await Product.create(req.body);
    return res.status(201).json(product);
  } catch (error) { return res.status(400).json({ message: error.message }); }
};
exports.updateProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!product) return res.status(404).json({ message: "Product not found." });
    return res.json(product);
  } catch (error) { return res.status(400).json({ message: error.message }); }
};
exports.deleteProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, { active: false }, { new: true });
    if (!product) return res.status(404).json({ message: "Product not found." });
    return res.json({ message: "Product deactivated." });
  } catch (error) { return res.status(400).json({ message: error.message }); }
};
