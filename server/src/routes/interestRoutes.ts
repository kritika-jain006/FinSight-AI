import express from "express";

import {
  createInterest,
  getInterest,
  updateInterest,
} from "../controllers/interestController";

import { protect } from "../middleware/authMiddleware";

const router = express.Router();

router.post("/", protect, createInterest);

router.get("/", protect, getInterest);

router.put("/", protect, updateInterest);

export default router;