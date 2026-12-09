import "dotenv/config";
import bcrypt from "bcryptjs";
import { createUser, findUserByEmail } from "./models/User.js";

const name = process.env.ADMIN_NAME?.trim();
const email = process.env.ADMIN_EMAIL?.toLowerCase().trim();
const password = process.env.ADMIN_PASSWORD;

if (!name || !email || !password) {
  throw new Error("ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASSWORD must be configured");
}

const existingUser = await findUserByEmail(email);
if (existingUser) {
  console.log("Admin already exists:", email);
} else {
  await createUser({
    name,
    email,
    passwordHash: await bcrypt.hash(password, 10),
    role: "admin",
    blocked: false,
  });
  console.log("Admin created:", email);
}
