# WhatsApp setup

The platform talks to WhatsApp through one interface
(`packages/shared/src/whatsapp/provider.ts`) with three implementations, selected by the
`WHATSAPP_PROVIDER` env var in `apps/api/.env`:

| Value       | Behavior                                                                       |
| ----------- | ------------------------------------------------------------------------------ |
| `mock`      | **Default.** No network. Auto-send + "Simular respuesta" work for demos.        |
| `meta`      | Meta Cloud API (Graph).                                                         |
| `dialog360` | 360dialog (BSP).                                                                |

Switching providers is a one-line env change + a restart — no code changes. Outbound messages are
persisted by the API's conversation service for **every** provider, so the dashboard thread and the
inbound webhook path are identical across mock and real.

---

## Option A — Meta Cloud API (recommended to start; free test number)

1. Create a Meta app at <https://developers.facebook.com/apps> → type **Business**.
2. Add the **WhatsApp** product. Meta provisions a **test sender number** and lets you add up to 5
   test recipient numbers (the phone you'll demo to must be added there).
3. From **WhatsApp → API Setup**, copy:
   - **Temporary access token** → `META_WA_ACCESS_TOKEN`
   - **Phone number ID** → `META_WA_PHONE_NUMBER_ID`
4. In `apps/api/.env`:
   ```env
   WHATSAPP_PROVIDER=meta
   META_WA_ACCESS_TOKEN=EAAB...
   META_WA_PHONE_NUMBER_ID=123456789012345
   META_WA_VERIFY_TOKEN=altum-verify-token      # any string; reused in step 5
   META_WA_APP_SECRET=...                        # App → Settings → Basic
   META_GRAPH_VERSION=v21.0
   ```
5. **Webhook**: WhatsApp → Configuration → Edit:
   - Callback URL: `https://<your-api-host>/api/whatsapp/webhook`
   - Verify token: the same `META_WA_VERIFY_TOKEN`
   - Subscribe to the **messages** field.
   The API answers the `GET` verification handshake automatically.
6. The temporary token expires in ~24h. For a lasting setup, create a **System User** with a permanent
   token (Business Settings → Users → System Users).

### Templates & the 24-hour window (important)

Business-initiated first contact (a lead who hasn't messaged you yet) must use a **pre-approved
template**. The Spanish templates this app sends are defined in
`packages/shared/src/whatsapp/templates.es.ts`:

- `altum_filter_a_es`, `altum_filter_b_es`, `altum_reject_es` — body uses `{{1}}` = name, `{{2}}` = dealership.

Submit equivalents for approval in **WhatsApp Manager → Message Templates** (category *Marketing* or
*Utility*). Until approved, demo on `mock`, or use one of Meta's sample templates. Free-form replies
(the dashboard composer) are allowed within 24h of the customer's last message.

---

## Option B — 360dialog

1. Get a 360dialog account and a connected WhatsApp number; copy the **API key**.
2. In `apps/api/.env`:
   ```env
   WHATSAPP_PROVIDER=dialog360
   D360_API_KEY=your-api-key
   D360_BASE_URL=https://waba-v2.360dialog.io
   ```
3. Configure the inbound webhook in the 360dialog hub to
   `https://<your-api-host>/api/whatsapp/webhook`.

360dialog uses the same Cloud API JSON shape as Meta, so message/template payloads and inbound parsing
are shared (`apps/api/src/whatsapp/wa-format.ts`).

---

## Per-location routing

Each dealer row has a `waPhone` (its WhatsApp number). Inbound webhooks are routed to the right
location by matching the recipient number, so Houston and Wheeling stay separate. Set each location's
real number in the DB (seeded with placeholders).

## Testing inbound locally

Webhooks need a public URL. Either deploy the API (Railway) and point the webhook there, or tunnel:

```bash
npx cloudflared tunnel --url http://localhost:4000
# use the printed https URL + /api/whatsapp/webhook as the callback
```

In `mock` mode you don't need any of this — the **⚡ Simular respuesta del cliente** button on a lead
feeds a fake inbound through the exact same webhook handler.
