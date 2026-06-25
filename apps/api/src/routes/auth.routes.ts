import { loginSchema } from "@altum/shared";
import { Router } from "express";
import { asyncHandler } from "../lib/http";
import { requireAuth } from "../middleware/auth.middleware";
import { getMe, login } from "../services/auth.service";

export const authRouter = Router();

authRouter.post(
  "/login",
  asyncHandler(async (req, res) => {
    const { email, password } = loginSchema.parse(req.body);
    res.json(await login(email, password));
  }),
);

authRouter.get(
  "/me",
  requireAuth,
  asyncHandler(async (req, res) => {
    res.json(await getMe(req.user!.userId));
  }),
);
