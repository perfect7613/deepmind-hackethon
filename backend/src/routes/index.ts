import { Router } from "express";
import authRoutes from "./auth.routes";
import jobRoutes from "./job.routes";
import bookingRoutes from "./booking.routes";
import reviewRoutes from "./review.routes";
import workerRoutes from "./worker.routes";
import categoryRoutes from "./category.routes";
import notificationRoutes from "./notification.routes";

const router = Router();

router.use("/auth", authRoutes);
router.use("/jobs", jobRoutes);
router.use("/bookings", bookingRoutes);
router.use("/reviews", reviewRoutes);
router.use("/workers", workerRoutes);
router.use("/categories", categoryRoutes);
router.use("/notifications", notificationRoutes);

export default router;

