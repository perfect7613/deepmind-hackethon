import { Router } from "express";
import { authMiddleware } from "../middleware/auth";
import * as notificationController from "../controllers/notification.controller";

const router = Router();

router.post("/send", authMiddleware, notificationController.sendTestNotification);

export default router;

