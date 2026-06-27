import express from "express";
import { protect } from "../middleware/authMiddleware";
import {
  getRecommendations,
} from "../controllers/recommendationController";

const router = express.Router();

router.get(
  "/",
  protect,
  getRecommendations
);

export default router;