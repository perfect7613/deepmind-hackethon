import { Router } from "express";
import { authMiddleware } from "../middleware/auth";
import * as bookingController from "../controllers/booking.controller";

const router = Router();

router.get("/active", authMiddleware, bookingController.getActiveBooking);
router.get("/mine", authMiddleware, bookingController.getMyBookings);
router.get("/:id", authMiddleware, bookingController.getBooking);
router.patch("/:id/status", authMiddleware, bookingController.updateStatus);
router.post("/:id/cancel", authMiddleware, bookingController.cancelBooking);

export default router;

