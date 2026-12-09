import bcrypt from "bcryptjs";
import {
  countUsers,
  createUser as insertUser,
  deleteUser as removeUser,
  findUserById,
  listUsers,
  updateUser,
} from "../models/User.js";

const publicUser = ({ passwordHash, ...user }) => user;

export const getUsers = async (req, res) => {
  try {
    const users = (await listUsers()).map(publicUser);
    return res.status(200).json({ users });
  } catch (err) {
    console.error("Get users failed:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const getUserStats = async (req, res) => {
  try {
    const [total, admins, members, blocked] = await Promise.all([
      countUsers(),
      countUsers({ role: "admin" }),
      countUsers({ role: "member" }),
      countUsers({ blocked: true }),
    ]);

    return res.status(200).json({ total, admins, members, blocked });
  } catch (err) {
    console.error("Get user stats failed:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const createUser = async (req, res) => {
  try {
    const name = String(req.body.name || "").trim();
    const email = String(req.body.email || "")
      .toLowerCase()
      .trim();
    const password = String(req.body.password || "");

    if (!name || !email || !password) {
      return res
        .status(400)
        .json({ message: "Name, email and password are required" });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await insertUser({
      name,
      email,
      passwordHash,
      role: "member",
    });

    return res.status(201).json({ user: publicUser(user) });
  } catch (err) {
    if (err.code === "23505") {
      return res.status(400).json({ message: "Email already exists" });
    }
    console.error("Create user failed:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const updateUserBlockedStatus = async (req, res) => {
  try {
    const user = await updateUser(req.params.id, {
      blocked: Boolean(req.body.blocked),
    });

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    return res.status(200).json({ message: "Updated", user: publicUser(user) });
  } catch (err) {
    console.error("Update user blocked status failed:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const deleteUser = async (req, res) => {
  try {
    const user = await findUserById(req.params.id);

    if (!user || user.role === "admin") {
      return res.status(400).json({ message: "Cannot delete admin" });
    }

    await removeUser(req.params.id);
    return res.status(200).json({ message: "Deleted" });
  } catch (err) {
    console.error("Delete user failed:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const updateCurrentUser = async (req, res) => {
  try {
    const name = String(req.body.name || "").trim();

    if (!name) {
      return res.status(400).json({ message: "Name required" });
    }

    const user = await updateUser(req.user._id, { name });

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    return res.status(200).json({ user: publicUser(user) });
  } catch (err) {
    console.error("Update current user failed:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
};
