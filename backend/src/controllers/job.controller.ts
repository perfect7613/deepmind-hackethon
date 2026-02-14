import { Response } from "express";
import { AuthRequest } from "../types";
import { sendSuccess, sendError } from "../utils/response";
import * as jobService from "../services/job.service";
import * as bookingService from "../services/booking.service";
import * as notificationService from "../services/notification.service";
import * as userService from "../services/user.service";
import admin from "firebase-admin";

export async function createJob(req: AuthRequest, res: Response) {
  try {
    const job = await jobService.createJob({ ...req.body, customerId: req.user!.uid });
    return sendSuccess(res, job, "Job created", 201);
  } catch (err: any) {
    return sendError(res, err.message, 500);
  }
}

export async function listJobs(req: AuthRequest, res: Response) {
  try {
    const { skill, status, city, limit } = req.query;
    const jobs = await jobService.listJobs({
      skill: skill as string,
      status: status as any,
      city: city as string,
      limit: limit ? parseInt(limit as string) : undefined,
    });
    return sendSuccess(res, jobs);
  } catch (err: any) {
    return sendError(res, err.message, 500);
  }
}

export async function getJob(req: AuthRequest, res: Response) {
  try {
    const job = await jobService.getJobById(req.params.id as string);
    if (!job) return sendError(res, "Job not found", 404);
    return sendSuccess(res, job);
  } catch (err: any) {
    return sendError(res, err.message, 500);
  }
}

export async function getMyJobs(req: AuthRequest, res: Response) {
  try {
    const jobs = await jobService.getJobsByUser(req.user!.uid, req.user!.role);
    return sendSuccess(res, jobs);
  } catch (err: any) {
    return sendError(res, err.message, 500);
  }
}

export async function acceptJob(req: AuthRequest, res: Response) {
  try {
    const job = await jobService.getJobById(req.params.id as string);
    if (!job) return sendError(res, "Job not found", 404);
    if (job.status !== "open") return sendError(res, "Job not available");

    await jobService.updateJobStatus(job.id, "accepted", {
      workerId: req.user!.uid,
      acceptedAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    const booking = await bookingService.createBooking({
      jobId: job.id,
      workerId: req.user!.uid,
      customerId: job.customerId,
    });

    // Notify customer that a worker accepted
    const worker = await userService.getUserById(req.user!.uid);
    notificationService.notifyJobAccepted(job.customerId, worker?.name || "Worker", job.skillRequired).catch(() => {});

    return sendSuccess(res, booking, "Job accepted");
  } catch (err: any) {
    return sendError(res, err.message, 500);
  }
}

export async function completeJob(req: AuthRequest, res: Response) {
  try {
    const job = await jobService.getJobById(req.params.id as string);
    if (!job) return sendError(res, "Job not found", 404);
    await jobService.updateJobStatus(job.id, "completed");
    return sendSuccess(res, null, "Job completed");
  } catch (err: any) {
    return sendError(res, err.message, 500);
  }
}

export async function cancelJob(req: AuthRequest, res: Response) {
  try {
    const job = await jobService.getJobById(req.params.id as string);
    if (!job) return sendError(res, "Job not found", 404);
    if (job.customerId !== req.user!.uid) return sendError(res, "Only the job owner can cancel", 403);
    if (job.status !== "open" && job.status !== "accepted") return sendError(res, "Cannot cancel this job");
    await jobService.updateJobStatus(job.id, "cancelled");
    return sendSuccess(res, null, "Job cancelled");
  } catch (err: any) {
    return sendError(res, err.message, 500);
  }
}

