import { Router, Request, Response } from "express";
import { CATEGORIES } from "../constants/categories";

const router = Router();

// No auth needed — public list
router.get("/", (_req: Request, res: Response) => {
  res.json({ success: true, message: "Categories", data: CATEGORIES });
});

export default router;

