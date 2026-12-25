
import "dotenv/config";
import express from "express";
import cors from "cors";

import productRoutes from "./routes/product.routes.js";
import categoryRoutes from "./routes/category.routes.js";
import supplierRoutes from "./routes/supplier.routes.js";
import stockRoutes from "./routes/stock.routes.js";

const app = express();

import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Serve frontend files
app.use(express.static(path.join(__dirname, "../public")));

app.use(cors());
app.use(express.json());

// Homepage
app.get("/", (req, res) => {
    res.json({
        message: "Inventory Management API is running!"
    });
});

// Health check
app.get("/health", (req, res) => {
    res.json({ status: "OK" });
});

// API routes
app.use("/api/products", productRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/suppliers", supplierRoutes);
app.use("/api/stock", stockRoutes);

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
