import cors from "cors";
import express from "express";
import { env } from "./env";
import { errorHandler } from "./middleware/error.middleware";
import { router } from "./routes";
import { getWhatsAppProvider } from "./whatsapp/provider.factory";

const app = express();

app.use(
  cors({
    origin: env.WEB_ORIGIN.split(",").map((s) => s.trim()),
    credentials: true,
  }),
);
app.use(express.json());
app.use("/api", router);
app.use(errorHandler);

getWhatsAppProvider(); // logs the active provider at boot

app.listen(env.PORT, () => {
  console.log(`🚗 Altum API running on http://localhost:${env.PORT}`);
});
