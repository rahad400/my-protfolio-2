import "dotenv/config";
import cors from "cors";
import express, {
  type NextFunction,
  type Request,
  type Response,
} from "express";
import authRoutes from "./routes/auth.routes";
import contactRoutes from "./routes/contact.routes";
import messagesRoutes from "./routes/messages.routes";
import projectsRoutes from "./routes/projects.routes";

// Express server for the portfolio, inside the same project.
// Run locally with:  npm run server
// It uses the same MongoDB and Gmail as the Next.js site.
// The live site still uses the Next.js API routes, so this server
// can never crash the portfolio — it is a separate process.

const app = express();
const PORT = Number(process.env.PORT || 5000);

// Only the portfolio site and localhost may call this API.
const allowedOrigins = [
  "https://rahad-one-lac.vercel.app",
  "http://localhost:3000",
  "http://127.0.0.1:3000",
];
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error("Origin not allowed"));
      }
    },
  }),
);

// Small body limit protects the server from huge payloads.
app.use(express.json({ limit: "100kb" }));

app.get("/", (_req, res) => {
  res.json({ ok: true, message: "Portfolio Express server is running" });
});
app.get("/health", (_req, res) => {
  res.json({ ok: true });
});

app.use("/api/auth", authRoutes);
app.use("/api/projects", projectsRoutes);
app.use("/api/contact", contactRoutes);
app.use("/api/messages", messagesRoutes);

// Unknown route
app.use((_req, res) => {
  res.status(404).json({ error: "Route not found" });
});

// Error handler: one bad request must never crash the server.
// eslint-disable-next-line @typescript-eslint/no-unused-vars
app.use((error: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error("Express error:", error.message);
  if (res.headersSent) return;
  res.status(500).json({ error: "Server error" });
});

// Last safety net: log unexpected errors instead of crashing.
process.on("unhandledRejection", (reason) => {
  console.error("Unhandled rejection:", reason);
});
process.on("uncaughtException", (error) => {
  console.error("Uncaught exception:", error);
});

const server = app.listen(PORT, () => {
  console.log(`Portfolio Express server running on http://localhost:${PORT}`);
});

// Close cleanly on Ctrl+C / deploy restart.
for (const signal of ["SIGINT", "SIGTERM"] as const) {
  process.on(signal, () => {
    server.close(() => process.exit(0));
  });
}
