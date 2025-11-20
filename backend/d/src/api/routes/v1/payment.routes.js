// src/api/routes/v1/payment.routes.js
import { Router } from "express";
// import { checkout, stripeWebhook, khaltiWebhook } from "../../controllers/payment.controller.js";

const r = Router();

// Example endpoints — swap in your real controller funcs:
r.post("/checkout", (_req, res) => res.json({ message: "checkout placeholder" }));
r.post("/webhooks/stripe", (_req, res) => res.json({ message: "stripe webhook placeholder" }));
r.post("/webhooks/khalti", (_req, res) => res.json({ message: "khalti webhook placeholder" }));

export default r; // <-- IMPORTANT
