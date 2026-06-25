import { Router } from "express";
import { authRouter } from "./auth.routes";
import { dealersRouter } from "./dealers.routes";
import { leadsRouter } from "./leads.routes";
import { whatsappRouter } from "./whatsapp.routes";

export const router = Router();

router.get("/health", (_req, res) => res.json({ ok: true }));
router.use("/auth", authRouter);
router.use("/dealers", dealersRouter);
router.use("/leads", leadsRouter);
router.use("/whatsapp", whatsappRouter);
