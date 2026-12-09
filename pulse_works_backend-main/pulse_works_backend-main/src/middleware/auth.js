import jwt from "jsonwebtoken";
import { findUserById } from "../models/User.js";
export async function auth(req, res, next) {
  const token = req.cookies.pulseworks_token;
  if (!token) return res.status(401).json({ message: "Login required" });

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return res.status(401).json({ message: "Invalid session" });
  }

  try {
    const user = await findUserById(payload.id);
    if (!user || user.blocked)
      return res.status(401).json({ message: "Account unavailable" });
    const safeUser = { ...user };
    delete safeUser.passwordHash;
    req.user = safeUser;
    return next();
  } catch (err) {
    return next(err);
  }
}
export function admin(req, res, next) {
  if (req.user.role !== "admin")
    return res.status(403).json({ message: "Admin only" });
  next();
}
