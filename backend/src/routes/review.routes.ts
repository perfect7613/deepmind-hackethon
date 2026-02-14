import { Router } from "express";
import { authMiddleware } from "../middleware/auth";
import * as reviewController from "../controllers/review.controller";

const router = Router();

router.post("/", authMiddleware, reviewController.createReview);
router.get("/worker/:workerId", authMiddleware, reviewController.getWorkerReviews);

export default router;

