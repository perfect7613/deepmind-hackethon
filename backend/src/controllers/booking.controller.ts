import { Response } from "express";
import { AuthRequest } from "../types";
import { sendSuccess, sendError } from "../utils/response";
import * as bookingService from "../services/booking.service";
import * as notificationService from "../services/notification.service";
import * as jobService from "../services/job.service";
import admin from "firebase-admin";

export async function getActiveBooking(req: AuthRequest, res: Response) {
  try {
    const booking = await bookingService.getActiveBooking(req.user!.uid);
    if (!booking) return sendError(res, "No active booking", 404);
    return sendSuccess(res, booking);
  } catch (err: any) {
    return sendError(res, err.message, 500);
  }
}

export async function getBooking(req: AuthRequest, res: Response) {
  try {
    const booking = await bookingService.getBookingById(req.params.id as string);
    if (!booking) return sendError(res, "Booking not found", 404);
    return sendSuccess(res, booking);
  } catch (err: any) {
    return sendError(res, err.message, 500);
  }
}

export async function updateStatus(req: AuthRequest, res: Response) {
  try {
    const { status } = req.body;
    const extra: Record<string, any> = {};

    if (status === "in_progress") extra.startedAt = admin.firestore.FieldValue.serverTimestamp();
    if (status === "completed") extra.completedAt = admin.firestore.FieldValue.serverTimestamp();

    await bookingService.updateBookingStatus(req.params.id as string, status, extra);

    // Notify the other party
    const booking = await bookingService.getBookingById(req.params.id as string);
    if (booking) {
      const job = await jobService.getJobById(booking.jobId);
      const skill = job?.skillRequired || "job";
      const targetId = req.user!.uid === booking.workerId ? booking.customerId : booking.workerId;
      notificationService.notifyBookingUpdate(targetId, status, skill).catch(() => {});
    }

    return sendSuccess(res, null, "Booking updated");
  } catch (err: any) {
    return sendError(res, err.message, 500);
  }
}

export async function cancelBooking(req: AuthRequest, res: Response) {
  try {
    const booking = await bookingService.getBookingById(req.params.id as string);
    if (!booking) return sendError(res, "Booking not found", 404);
    if (booking.workerId !== req.user!.uid && booking.customerId !== req.user!.uid) {
      return sendError(res, "Not your booking", 403);
    }
    if (booking.status === "completed" || booking.status === "disputed") {
      return sendError(res, "Cannot cancel this booking");
    }
    await bookingService.updateBookingStatus(booking.id, "disputed", {
      cancelledBy: req.user!.uid,
      cancelledAt: admin.firestore.FieldValue.serverTimestamp(),
    });
    return sendSuccess(res, null, "Booking cancelled");
  } catch (err: any) {
    return sendError(res, err.message, 500);
  }
}

export async function getMyBookings(req: AuthRequest, res: Response) {
  try {
    const bookings = await bookingService.getBookingsByUser(req.user!.uid);
    return sendSuccess(res, bookings);
  } catch (err: any) {
    return sendError(res, err.message, 500);
  }
}

