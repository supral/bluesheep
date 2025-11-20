// src/api/routes/v1/payment.routes.js
import { Router } from "express";
// Later you can plug in real controllers:
// import { checkout, stripeWebhook, khaltiWebhook } from "../../controllers/payment.controller.js";

const router = Router();

// Example endpoints — swap in your real controller funcs:

// POST /api/v1/payments/checkout
router.post("/checkout", (_req, res) =>
  res.json({ message: "checkout placeholder" })
);

// POST /api/v1/payments/webhooks/stripe
router.post("/webhooks/stripe", (_req, res) =>
  res.json({ message: "stripe webhook placeholder" })
);

// POST /api/v1/payments/webhooks/khalti
router.post("/webhooks/khalti", (_req, res) =>
  res.json({ message: "khalti webhook placeholder" })
);

export default router;
