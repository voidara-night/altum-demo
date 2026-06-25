import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { env } from "../env";
import { ApiError } from "../lib/http";

interface JwtPayload {
  userId: string;
  dealerId: string;
  role: string;
}

export function requireAuth(req: Request, _res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    throw new ApiError(401, "No autorizado");
  }
  try {
    const payload = jwt.verify(header.slice(7), env.JWT_SECRET) as JwtPayload;
    req.user = {
      userId: payload.userId,
      dealerId: payload.dealerId,
      role: payload.role,
    };
    next();
  } catch {
    throw new ApiError(401, "Sesión inválida o expirada");
  }
}
