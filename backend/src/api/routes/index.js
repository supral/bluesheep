// src/api/routes/index.js
import { Router } from "express";
import v1 from "./v1/index.js"; // make sure this file also uses ESM default export

const router = Router();
router.use("/v1", v1);

export default router;
