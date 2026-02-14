import { Response } from "express";
import { AuthRequest } from "../types";
import { sendSuccess, sendError } from "../utils/response";
import * as notificationService from "../services/notification.service";

export async function sendTestNotification(req: AuthRequest, res: Response) {
  try {
    const { userId, title, body, data } = req.body;
    const targetId = userId || req.user!.uid;
    const result = await notificationService.sendPushToUser(
      targetId,
      title || "VoiceKaam Test",
      body || "Yeh ek test notification hai",
      data,
    );
    return sendSuccess(res, result, result.sent ? "Notification sent" : "Notification failed");
  } catch (err: any) {
    return sendError(res, err.message, 500);
  }
}

