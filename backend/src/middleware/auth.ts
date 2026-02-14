import { Response, NextFunction } from "express";
import { auth, db } from "../config/firebase";
import { AuthRequest, Role } from "../types";
import { sendError } from "../utils/response";

export async function authMiddleware(req: AuthRequest, res: Response, next: NextFunction) {
  const token = req.headers.authorization?.replace("Bearer ", "");
  if (!token) return sendError(res, "No token provided", 401);

  try {
    const decoded = await auth.verifyIdToken(token);
    const userDoc = await db.collection("users").doc(decoded.uid).get();
    const role = userDoc.exists ? (userDoc.data()?.role as Role) : undefined;
    req.user = { uid: decoded.uid, role: role! };
    next();
  } catch (err: any) {
    console.error("Auth error:", err.message || err);
    return sendError(res, "Invalid token", 401);
  }
}

export function requireRole(...roles: Role[]) {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return sendError(res, "Forbidden", 403);
    }
    next();
  };
}

