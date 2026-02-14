import { Response } from "express";
import { AuthRequest } from "../types";
import { sendSuccess, sendError } from "../utils/response";
import * as userService from "../services/user.service";

export async function createProfile(req: AuthRequest, res: Response) {
  try {
    const profile = await userService.createWorkerProfile(req.user!.uid, req.body);
    return sendSuccess(res, profile, "Worker profile created", 201);
  } catch (err: any) {
    return sendError(res, err.message, 500);
  }
}

export async function updateProfile(req: AuthRequest, res: Response) {
  try {
    await userService.updateWorkerProfile(req.user!.uid, req.body);
    return sendSuccess(res, null, "Profile updated");
  } catch (err: any) {
    return sendError(res, err.message, 500);
  }
}

export async function toggleAvailability(req: AuthRequest, res: Response) {
  try {
    const profile = await userService.getWorkerProfile(req.user!.uid);
    if (!profile) return sendError(res, "Worker profile not found", 404);
    await userService.updateWorkerProfile(req.user!.uid, {
      availableToday: !profile.availableToday,
    });
    return sendSuccess(res, { availableToday: !profile.availableToday }, "Availability toggled");
  } catch (err: any) {
    return sendError(res, err.message, 500);
  }
}

export async function getPortfolio(req: AuthRequest, res: Response) {
  try {
    const portfolio = await userService.getWorkerPortfolio(req.params.workerId as string);
    if (!portfolio) return sendError(res, "Worker not found", 404);
    return sendSuccess(res, portfolio);
  } catch (err: any) {
    return sendError(res, err.message, 500);
  }
}

export async function searchWorkers(req: AuthRequest, res: Response) {
  try {
    const { skill, city, available, limit } = req.query;
    const workers = await userService.searchWorkers({
      skill: skill as string,
      city: city as string,
      available: available === "true" ? true : available === "false" ? false : undefined,
      limit: limit ? parseInt(limit as string) : undefined,
    });
    return sendSuccess(res, workers);
  } catch (err: any) {
    return sendError(res, err.message, 500);
  }
}

