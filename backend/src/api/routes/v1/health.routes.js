import { Router } from "express";

const router = Router();

// Simple health/readiness probe
// GET /api/v1/health
router.get("/", (_req, res) => {
  res.json({
    status: "ok",
    uptime: process.uptime(),
    time: new Date().toISOString(),
  });
});

export default router;
