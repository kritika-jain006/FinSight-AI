import express from "express";
import {
  createSavings,
  getSavings,
  updateSavings,
} from "../controllers/savingsController";

import { protect } from "../middleware/authMiddleware";

const router = express.Router();

router.post("/", protect, createSavings);
router.get("/", protect, getSavings);
router.put("/", protect, updateSavings);

export default router;