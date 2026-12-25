
import express from "express";
import prisma from "../config/prisma.js";

const router = express.Router();

// GET all categories
router.get("/", async (req, res) => {
    try {
        const categories = await prisma.category.findMany({
            include: { products: true }
        });
        res.json(categories);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// GET category by ID
router.get("/:id", async (req, res) => {
    try {
        const category = await prisma.category.findUnique({
            where: { id: Number(req.params.id) },
            include: { products: true }
        });

        if (!category) {
            return res.status(404).json({ message: "Category not found" });
        }

        res.json(category);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// CREATE category
router.post("/", async (req, res) => {
    try {
        const category = await prisma.category.create({
            data: { name: req.body.name }
        });

        res.status(201).json(category);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// UPDATE category
router.put("/:id", async (req, res) => {
    try {
        const category = await prisma.category.update({
            where: { id: Number(req.params.id) },
            data: { name: req.body.name }
        });

        res.json(category);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// DELETE category
router.delete("/:id", async (req, res) => {
    try {
        await prisma.category.delete({
            where: { id: Number(req.params.id) }
        });

        res.json({ message: "Category deleted successfully" });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

export default router;
