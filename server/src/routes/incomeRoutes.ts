import express from "express";
import {
  addIncome,
  getIncome,
  updateIncome,
  deleteIncome,
} from "../controllers/incomeController";

import { protect } from "../middleware/authMiddleware";

const router = express.Router();

router.post("/", protect, addIncome);
router.get("/", protect, getIncome);
router.put("/:id", protect, updateIncome);
router.delete("/:id", protect, deleteIncome);

export default router;