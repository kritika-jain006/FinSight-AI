import express from "express";
import { getPredictions } from "../controllers/predictionController";
import { protect } from "../middleware/authMiddleware";

const router = express.Router();

router.get("/", protect, getPredictions);

export default router;