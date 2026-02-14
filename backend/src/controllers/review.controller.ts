import { Response } from "express";
import { AuthRequest } from "../types";
import { sendSuccess, sendError } from "../utils/response";
import * as reviewService from "../services/review.service";

export async function createReview(req: AuthRequest, res: Response) {
  try {
    const review = await reviewService.createReview({
      ...req.body,
      reviewerId: req.user!.uid,
    });
    return sendSuccess(res, review, "Review submitted", 201);
  } catch (err: any) {
    return sendError(res, err.message, 500);
  }
}

export async function getWorkerReviews(req: AuthRequest, res: Response) {
  try {
    const reviews = await reviewService.getReviewsByUser(req.params.workerId as string);
    return sendSuccess(res, reviews);
  } catch (err: any) {
    return sendError(res, err.message, 500);
  }
}

