import express from "express";
import { getSubscriptionStatus, createOrder, verifyPayment } from "../controllers/subscriptionController.js";
import {protect} from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/status", protect, getSubscriptionStatus);
router.post("/create-order", protect, createOrder);
router.post("/verify", protect, verifyPayment);

export default router;