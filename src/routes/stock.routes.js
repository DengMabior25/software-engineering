
import express from "express";
import prisma from "../config/prisma.js";

const router = express.Router();

// GET all stock movements
router.get("/", async (req, res) => {
    try {
        const movements = await prisma.stockMovement.findMany({
            include: { product: true },
            orderBy: { createdAt: "desc" }
        });

        res.json(movements);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// CREATE stock movement
router.post("/", async (req, res) => {
    try {
        const { productId, type, quantity, note } = req.body;

        const id = Number(productId);
        const amount = Number(quantity);
        const movementType = String(type).toUpperCase();

        if (!Number.isInteger(id) || id <= 0 ||
            !Number.isInteger(amount) || amount <= 0) {
            return res.status(400).json({
                message: "Valid product ID and positive quantity are required"
            });
        }

        if (!["IN", "OUT"].includes(movementType)) {
            return res.status(400).json({
                message: "Type must be IN or OUT"
            });
        }

        const movement = await prisma.$transaction(async (tx) => {
            const product = await tx.product.findUnique({
                where: { id }
            });

            if (!product) {
                throw new Error("Product not found");
            }

            if (movementType === "OUT" && product.quantity < amount) {
                throw new Error("Insufficient stock");
            }

            await tx.product.update({
                where: { id },
                data: {
                    quantity: {
                        [movementType === "IN" ? "increment" : "decrement"]: amount
                    }
                }
            });

            return tx.stockMovement.create({
                data: {
                    productId: id,
                    type: movementType,
                    quantity: amount,
                    note
                },
                include: { product: true }
            });
        });

        res.status(201).json({
            message: "Stock movement recorded successfully",
            movement
        });

    } catch (error) {
        const status = error.message === "Product not found" ? 404 :
            error.message === "Insufficient stock" ? 409 : 400;

        res.status(status).json({ message: error.message });
    }
});

export default router;
