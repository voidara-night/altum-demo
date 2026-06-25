import type { NextFunction, Request, Response } from "express";
import { ApiError } from "../lib/http";

/**
 * Binds the request to the authenticated user's dealer. Every tenant-scoped
 * query MUST filter by req.dealerId so one location can never read another's
 * data. Run after requireAuth.
 */
export function tenantScope(req: Request, _res: Response, next: NextFunction) {
  if (!req.user) throw new ApiError(401, "No autorizado");
  req.dealerId = req.user.dealerId;
  next();
}
