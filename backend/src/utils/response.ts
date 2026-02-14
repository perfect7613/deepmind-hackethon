import { Response } from "express";

export function sendSuccess(res: Response, data: any, message = "Success", status = 200) {
  return res.status(status).json({ success: true, message, data });
}

export function sendError(res: Response, message: string, status = 400, details?: any) {
  return res.status(status).json({ success: false, message, error: details });
}

