import { Router } from "express";
import { authMiddleware, requireRole } from "../middleware/auth";
import * as workerController from "../controllers/worker.controller";

const router = Router();

router.get("/search", authMiddleware, workerController.searchWorkers);
router.post("/profile", authMiddleware, requireRole("worker"), workerController.createProfile);
router.patch("/profile", authMiddleware, requireRole("worker"), workerController.updateProfile);
router.post("/toggle-availability", authMiddleware, requireRole("worker"), workerController.toggleAvailability);
router.get("/:workerId/portfolio", authMiddleware, workerController.getPortfolio);

export default router;

