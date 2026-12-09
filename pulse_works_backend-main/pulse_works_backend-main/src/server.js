import "dotenv/config";
import express from "express";
import { supabase } from "./lib/supabase.js";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import auth from "./routes/auth.js";
import users from "./routes/users.js";
import tasks from "./routes/tasks.js";

const frontendOrigin = new URL(
  process.env.FRONTEND_URL || "http://localhost:5173",
).origin;
const app = express();
app.use(
  cors({
    origin: frontendOrigin,
    credentials: true,
  }),
);
app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());
app.get("/", (req, res) =>
  res.status(200).json({
    success: true,
    message: "PulseWorks API is running",
  }),
);
app.get("/api/health", (req, res) => res.json({ ok: true }));
app.use("/api/auth", auth);
app.use("/api/users", users);
app.use("/api/tasks", tasks);
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ message: "Server error" });
});

export default app;

if (!process.env.VERCEL) {
  const port = process.env.PORT || 5001;
  try {
    const { error } = await supabase
      .from("app_users")
      .select("id", { head: true })
      .limit(1);
    if (error) throw error;

    app.listen(port, () => {
      console.log(`PulseWorks API running on http://localhost:${port}`);
    });
  } catch (e) {
    console.error("Supabase connection failed:", e.message);
    process.exit(1);
  }
}
