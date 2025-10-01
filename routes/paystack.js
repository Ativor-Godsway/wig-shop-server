import express from "express";
import axios from "axios";
import crypto from "crypto";
import Order from "../models/order.model.js";

const PaystackRouter = express.Router();

// Verify Paystack payment
PaystackRouter.get("/verify/:reference", async (req, res) => {
  try {
    const { reference } = req.params;
    const response = await axios.get(
      `https://api.paystack.co/transaction/verify/${reference}`,
      {
        headers: {
          Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
        },
      }
    );

    res.json(response.data);
  } catch (error) {
    console.error(error.response?.data || error.message);
    res.status(400).json({ error: "Payment verification failed" });
  }
});

// ✅ Webhook: automatically update order
PaystackRouter.post(
  "/webhook",
  express.json({ type: "application/json" }),
  async (req, res) => {
    const secret = process.env.PAYSTACK_SECRET_KEY;
    const hash = crypto
      .createHmac("sha512", secret)
      .update(JSON.stringify(req.body))
      .digest("hex");

    if (hash === req.headers["x-paystack-signature"]) {
      const event = req.body;

      if (event.event === "charge.success") {
        const reference = event.data.reference;

        try {
          // Find order with this reference
          const order = await Order.findOne({ reference });

          if (order) {
            order.isPaid = true;
            order.status = "paid";
            order.paidAt = Date.now();
            await order.save();

            console.log("✅ Order updated from webhook:", reference);
          } else {
            console.log("⚠️ No order found with reference:", reference);
          }
        } catch (err) {
          console.error("❌ Error updating order via webhook:", err.message);
        }
      }
    }

    res.sendStatus(200); // Always respond 200
  }
);

export default PaystackRouter;
