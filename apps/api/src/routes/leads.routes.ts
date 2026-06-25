import {
  CLASSIFICATIONS,
  FOLLOW_UP_STATUSES,
  createLeadSchema,
  type Classification,
  type FollowUpStatus,
} from "@altum/shared";
import { Router } from "express";
import { z } from "zod";
import { isDev } from "../env";
import { ApiError, asyncHandler } from "../lib/http";
import { requireAuth } from "../middleware/auth.middleware";
import { tenantScope } from "../middleware/tenant.middleware";
import {
  createLead,
  getLeadDetail,
  listLeads,
  sendManualMessage,
  simulateInboundReply,
  updateStatus,
} from "../services/lead.service";

export const leadsRouter = Router();

// Public — the pre-qualification form submits here.
leadsRouter.post(
  "/",
  asyncHandler(async (req, res) => {
    const input = createLeadSchema.parse(req.body);
    res.status(201).json(await createLead(input));
  }),
);

// Everything below requires a logged-in BDC user and is scoped to their dealer.
leadsRouter.use(requireAuth, tenantScope);

const asString = (v: unknown): string | undefined =>
  typeof v === "string" ? v : undefined;

leadsRouter.get(
  "/",
  asyncHandler(async (req, res) => {
    const rawClass = asString(req.query.classification);
    const rawStatus = asString(req.query.status);
    const classification =
      rawClass && (CLASSIFICATIONS as readonly string[]).includes(rawClass)
        ? (rawClass as Classification)
        : undefined;
    const status =
      rawStatus && (FOLLOW_UP_STATUSES as readonly string[]).includes(rawStatus)
        ? (rawStatus as FollowUpStatus)
        : undefined;
    res.json(
      await listLeads(req.dealerId!, {
        classification,
        status,
        q: asString(req.query.q),
      }),
    );
  }),
);

leadsRouter.get(
  "/:id",
  asyncHandler(async (req, res) => {
    res.json(await getLeadDetail(req.params.id, req.dealerId!));
  }),
);

const statusSchema = z.object({ status: z.enum(FOLLOW_UP_STATUSES) });
leadsRouter.patch(
  "/:id/status",
  asyncHandler(async (req, res) => {
    const { status } = statusSchema.parse(req.body);
    res.json(await updateStatus(req.params.id, req.dealerId!, status));
  }),
);

const messageSchema = z.object({ body: z.string().min(1, "Mensaje vacío") });
leadsRouter.post(
  "/:id/messages",
  asyncHandler(async (req, res) => {
    const { body } = messageSchema.parse(req.body);
    res.json(await sendManualMessage(req.params.id, req.dealerId!, body));
  }),
);

const simulateSchema = z.object({ text: z.string().optional() });
leadsRouter.post(
  "/:id/simulate-reply",
  asyncHandler(async (req, res) => {
    if (!isDev) throw new ApiError(403, "No disponible en producción");
    const { text } = simulateSchema.parse(req.body ?? {});
    res.json(await simulateInboundReply(req.params.id, req.dealerId!, text));
  }),
);
