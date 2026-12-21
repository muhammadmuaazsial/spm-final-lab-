import "dotenv/config";
import cors from "cors";
import express from "express";
import session from "express-session";
import pool from "./db.js";
import adminRoutes from "./routes/admin.js";
import authRoutes from "./routes/auth.js";
import complaintRoutes from "./routes/complaints.js";

const app = express();
const port = Number(process.env.PORT || 3001);
const clientOrigins = [
  process.env.CLIENT_ORIGIN || "http://localhost:5173",
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  "http://localhost:5174",
  "http://127.0.0.1:5174",
];

if (!process.env.SESSION_SECRET) {
  throw new Error("SESSION_SECRET must be set in server/.env.");
}

app.use(cors({
  origin: clientOrigins,
  credentials: true,
}));
app.use(express.json({ limit: "16kb" }));
app.use(session({
  name: "connect.sid",
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    sameSite: "lax",
    secure: false,
    maxAge: 1000 * 60 * 60 * 8,
  },
}));

app.use("/api/auth", authRoutes);
app.use("/api/complaints", complaintRoutes);
app.use("/api/admin", adminRoutes);

app.use((error, _req, res, _next) => {
  console.error(error);
  if (res.headersSent) return;
  return res.status(500).json({ error: "A server error occurred. Check the server console." });
});

const server = app.listen(port, "127.0.0.1", () => {
  console.log(`Campus Complaint API listening at http://localhost:${port}`);
});

async function shutdown() {
  server.close(async () => {
    await pool.end();
    process.exit(0);
  });
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
