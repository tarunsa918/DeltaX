import Razorpay from "razorpay";
import crypto from "crypto";
import User from "../models/User.js";

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

// Check if user's trial has expired
export const getSubscriptionStatus = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const trialStart = new Date(user.trialStartDate);
    const now = new Date();
    const daysDiff = (now - trialStart) / (1000 * 60 * 60 * 24);
    const trialExpired = daysDiff > 7;

    res.json({
      plan: user.plan,
      trialExpired,
      daysLeft: Math.max(0, 7 - Math.floor(daysDiff)),
      subscriptionStatus: user.subscriptionStatus,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Create Razorpay order
export const createOrder = async (req, res) => {
  try {
    const order = await razorpay.orders.create({
      amount: 4900, // ₹49in paise
      currency: "INR",
      receipt: `receipt_${req.user._id}`,
    });
    res.json(order);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Verify payment and activate pro
export const verifyPayment = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

    const sign = razorpay_order_id + "|" + razorpay_payment_id;
    const expectedSign = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(sign)
      .digest("hex");

    if (expectedSign !== razorpay_signature)
      return res.status(400).json({ message: "Invalid payment signature" });

    await User.findByIdAndUpdate(req.user._id, {
      plan: "pro",
      subscriptionId: razorpay_payment_id,
      subscriptionStatus: "active",
    });

    res.json({ message: "Payment verified, plan upgraded to Pro!" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};