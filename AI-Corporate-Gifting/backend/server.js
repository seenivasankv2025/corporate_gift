const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const connectDB = require("./config/db");
dotenv.config();

const app = express();
app.use(cors({ origin: true }));
app.use(express.json({ limit: "1mb" }));

app.get("/api/health", (_req, res) => res.json({ status: "ok", service: "corporate-gifting-api" }));
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/products", require("./routes/productRoutes"));
app.use("/api/orders", require("./routes/orderRoutes"));

app.post("/api/quote", (req, res) => {
  const fs = require("fs");
  const path = require("path");
  const products = JSON.parse(fs.readFileSync(path.join(__dirname, "data/products.json"), "utf8"));
  const { items, quantity = 1, company = "Your Company" } = req.body;
  if (!Array.isArray(items) || !items.length || !Number.isInteger(Number(quantity)) || Number(quantity) < 1)
    return res.status(400).json({ message: "Provide items and a valid quantity." });
  const lines = items.map(({ productId, count = 1 }) => {
    const product = products.find(p => p.id === Number(productId));
    if (!product) return null;
    return { productId: product.id, name: product.name, unitPrice: product.price, count: Number(count), total: product.price * Number(count) };
  });
  if (lines.some(x => !x) || lines.some(x => !Number.isInteger(x.count) || x.count < 1))
    return res.status(400).json({ message: "One or more product IDs or counts are invalid." });
  const subtotal = lines.reduce((s, x) => s + x.total, 0) * Number(quantity);
  const packaging = Math.round(subtotal * 0.05);
  const shipping = subtotal >= 10000 ? 0 : 500;
  const taxable = subtotal + packaging + shipping;
  const gst = Math.round(taxable * 0.18);
  return res.json({ company, quantity: Number(quantity), lines, subtotal, packaging, shipping, taxable, gst, grandTotal: taxable + gst,
    note: "Illustrative estimate only. Confirm applicable GST classification/rate and shipping before issuing a tax invoice." });
});

const PORT = process.env.PORT || 5000;
connectDB().finally(() => app.listen(PORT, () => console.log(`API running at http://localhost:${PORT}`)));
