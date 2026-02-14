import { Router } from "express";
import { authMiddleware, requireRole } from "../middleware/auth";
import * as jobController from "../controllers/job.controller";

const router = Router();

router.post("/", authMiddleware, requireRole("customer"), jobController.createJob);
router.get("/", authMiddleware, jobController.listJobs);
router.get("/mine", authMiddleware, jobController.getMyJobs);
router.get("/:id", authMiddleware, jobController.getJob);
router.post("/:id/accept", authMiddleware, requireRole("worker"), jobController.acceptJob);
router.post("/:id/complete", authMiddleware, jobController.completeJob);
router.post("/:id/cancel", authMiddleware, jobController.cancelJob);

export default router;

