import { Router } from "express";
import { authMiddleware } from "../middleware/auth";
import * as authController from "../controllers/auth.controller";

const router = Router();

router.post("/register", authMiddleware, authController.register);
router.get("/profile", authMiddleware, authController.getProfile);
router.patch("/profile", authMiddleware, authController.updateProfile);
router.patch("/fcm-token", authMiddleware, authController.updateFcmToken);

export default router;

