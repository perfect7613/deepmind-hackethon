import { Response } from "express";
import { AuthRequest } from "../types";
import { sendSuccess, sendError } from "../utils/response";
import * as userService from "../services/user.service";

export async function register(req: AuthRequest, res: Response) {
  try {
    const { phoneNumber, name, role, preferredLanguage, lat, lng, city } = req.body;
    const user = await userService.createUser(req.user!.uid, {
      phoneNumber, name, role, preferredLanguage, lat, lng, city,
    });
    return sendSuccess(res, user, "Registered", 201);
  } catch (err: any) {
    return sendError(res, err.message, 500);
  }
}

export async function getProfile(req: AuthRequest, res: Response) {
  try {
    const user = await userService.getUserById(req.user!.uid);
    if (!user) return sendError(res, "User not found", 404);
    return sendSuccess(res, user);
  } catch (err: any) {
    return sendError(res, err.message, 500);
  }
}

export async function updateProfile(req: AuthRequest, res: Response) {
  try {
    await userService.updateUser(req.user!.uid, req.body);
    return sendSuccess(res, null, "Profile updated");
  } catch (err: any) {
    return sendError(res, err.message, 500);
  }
}

export async function updateFcmToken(req: AuthRequest, res: Response) {
  try {
    const { fcmToken } = req.body;
    if (!fcmToken) return sendError(res, "fcmToken is required", 400);
    await userService.updateUser(req.user!.uid, { fcmToken });
    return sendSuccess(res, null, "FCM token updated");
  } catch (err: any) {
    return sendError(res, err.message, 500);
  }
}

