
import express from "express";
import prisma from "../config/prisma.js";

const router = express.Router();

// GET all suppliers
router.get("/", async (req, res) => {
    try {
        const suppliers = await prisma.supplier.findMany({
            include: { products: true }
        });

        res.json(suppliers);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// GET supplier by ID
router.get("/:id", async (req, res) => {
    try {
        const supplier = await prisma.supplier.findUnique({
            where: { id: Number(req.params.id) },
            include: { products: true }
        });

        if (!supplier) {
            return res.status(404).json({ message: "Supplier not found" });
        }

        res.json(supplier);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// CREATE supplier
router.post("/", async (req, res) => {
    try {
        const { name, email, phone, address } = req.body;

        const supplier = await prisma.supplier.create({
            data: { name, email, phone, address }
        });

        res.status(201).json(supplier);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// UPDATE supplier
router.put("/:id", async (req, res) => {
    try {
        const { name, email, phone, address } = req.body;

        const supplier = await prisma.supplier.update({
            where: { id: Number(req.params.id) },
            data: { name, email, phone, address }
        });

        res.json(supplier);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// DELETE supplier
router.delete("/:id", async (req, res) => {
    try {
        await prisma.supplier.delete({
            where: { id: Number(req.params.id) }
        });

        res.json({ message: "Supplier deleted successfully" });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

export default router;
