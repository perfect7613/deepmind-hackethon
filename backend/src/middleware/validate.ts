import { Request, Response, NextFunction } from "express";
import { ZodSchema } from "zod";
import { sendError } from "../utils/response";

export function validate(schema: ZodSchema) {
  return (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      const details = result.error.issues.map((e: any) => ({
        field: e.path.join("."),
        message: e.message,
      }));
      return sendError(res, "Validation failed", 400, details);
    }
    req.body = result.data;
    next();
  };
}

