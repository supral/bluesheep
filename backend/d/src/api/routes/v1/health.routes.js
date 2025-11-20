import { Router } from "express";

const r = Router();

// Simple health/readiness probes
r.get("/", (_req, res) => {
  res.json({
    status: "ok",
    uptime: process.uptime(),
    time: new Date().toISOString(),
  });
});

export default r;
