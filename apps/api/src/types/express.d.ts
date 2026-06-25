import "express";

declare global {
  namespace Express {
    interface Request {
      user?: { userId: string; dealerId: string; role: string };
      /** Set by tenantScope — every tenant-scoped query filters on this. */
      dealerId?: string;
    }
  }
}
