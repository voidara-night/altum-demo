import { Router } from "express";
import { env } from "../env";
import { asyncHandler } from "../lib/http";
import { ingestInbound } from "../services/conversation.service";
import { getWhatsAppProvider } from "../whatsapp/provider.factory";

export const whatsappRouter = Router();

// Meta/360dialog webhook verification handshake.
whatsappRouter.get("/webhook", (req, res) => {
  const mode = req.query["hub.mode"];
  const token = req.query["hub.verify_token"];
  const challenge = req.query["hub.challenge"];
  if (mode === "subscribe" && token === env.META_WA_VERIFY_TOKEN) {
    return res.status(200).send(String(challenge ?? ""));
  }
  return res.sendStatus(403);
});

// Inbound messages. Acknowledge fast — providers retry on non-2xx.
whatsappRouter.post(
  "/webhook",
  asyncHandler(async (req, res) => {
    const inbound = getWhatsAppProvider().parseInboundWebhook(req.body);
    if (inbound) await ingestInbound(inbound);
    res.sendStatus(200);
  }),
);
