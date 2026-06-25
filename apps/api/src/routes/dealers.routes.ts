import { Router } from "express";
import { prisma } from "../db";
import { asyncHandler } from "../lib/http";
import { toDealerDTO } from "../lib/mappers";

export const dealersRouter = Router();

// Public — powers the location selector on the landing form.
dealersRouter.get(
  "/",
  asyncHandler(async (_req, res) => {
    const dealers = await prisma.dealer.findMany({ orderBy: { name: "asc" } });
    res.json(dealers.map(toDealerDTO));
  }),
);
