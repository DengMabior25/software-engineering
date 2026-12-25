
import express from "express";
import prisma from "../config/prisma.js";

const router = express.Router();

// GET all products
router.get("/", async (req, res) => {
    try {
        const products = await prisma.product.findMany({
            include: {
                category: true,
                supplier: true
            }
        });

        res.json(products);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// GET product by ID
router.get("/:id", async (req, res) => {
    try {
        const product = await prisma.product.findUnique({
            where: { id: Number(req.params.id) },
            include: {
                category: true,
                supplier: true,
                movements: true
            }
        });

        if (!product) {
            return res.status(404).json({ message: "Product not found" });
        }

        res.json(product);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// CREATE product
router.post("/", async (req, res) => {
    try {
        const {
            name, sku, description, price,
            quantity, categoryId, supplierId
        } = req.body;

        const product = await prisma.product.create({
            data: {
                name,
                sku,
                description,
                price,
                quantity: Number(quantity ?? 0),
                categoryId: Number(categoryId),
                supplierId: Number(supplierId)
            }
        });

        res.status(201).json(product);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// UPDATE product
router.put("/:id", async (req, res) => {
    try {
        const {
            name, sku, description, price,
            quantity, categoryId, supplierId
        } = req.body;

        const product = await prisma.product.update({
            where: { id: Number(req.params.id) },
            data: {
                name,
                sku,
                description,
                price: price === undefined ? undefined : Number(price),
                quantity: quantity === undefined ? undefined : Number(quantity),
                categoryId: categoryId === undefined ? undefined : Number(categoryId),
                supplierId: supplierId === undefined ? undefined : Number(supplierId)
            }
        });

        res.json(product);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// DELETE product
router.delete("/:id", async (req, res) => {
    try {
        await prisma.product.delete({
            where: { id: Number(req.params.id) }
        });

        res.json({ message: "Product deleted successfully" });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

export default router;
