import {
  countTasks,
  createTask as insertTask,
  deleteTask as removeTask,
  getTaskById as findTaskById,
  listTasks,
  updateTaskStatus as saveTaskStatus,
} from "../models/Task.js";
import { findUserById } from "../models/User.js";
import { isValidId } from "../lib/ids.js";

const validStatuses = ["pending", "in_progress", "completed"];
const validPriorities = ["low", "medium", "high"];
const getTaskFilters = (user) =>
  user.role === "admin" ? {} : { assignedTo: user._id };

export const getRecentTasks = async (req, res) => {
  try {
    const tasks = await listTasks({
      ...getTaskFilters(req.user),
      limit: 5,
    });
    return res.status(200).json({ tasks });
  } catch (err) {
    console.error("Get recent tasks failed:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const getTasksByStatus = async (req, res) => {
  try {
    if (!validStatuses.includes(req.params.status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    const tasks = await listTasks({
      ...getTaskFilters(req.user),
      status: req.params.status,
    });
    return res.status(200).json({ tasks });
  } catch (err) {
    console.error("Get tasks by status failed:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const getTasksByPriority = async (req, res) => {
  try {
    if (!validPriorities.includes(req.params.priority)) {
      return res.status(400).json({ message: "Invalid priority" });
    }

    const tasks = await listTasks({
      ...getTaskFilters(req.user),
      priority: req.params.priority,
    });
    return res.status(200).json({ tasks });
  } catch (err) {
    console.error("Get tasks by priority failed:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const getTaskById = async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({ message: "Invalid task ID" });
    }

    const task = await findTaskById(req.params.id);
    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    if (
      req.user.role !== "admin" &&
      String(task.assignedTo?._id || task.assignedTo) !== String(req.user._id)
    ) {
      return res.status(403).json({ message: "Not allowed" });
    }

    return res.status(200).json({ task });
  } catch (err) {
    console.error("Get task by ID failed:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const getTasks = async (req, res) => {
  try {
    const tasks = await listTasks(getTaskFilters(req.user));
    return res.status(200).json({ tasks });
  } catch (err) {
    console.error("Get tasks failed:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const getTaskStats = async (req, res) => {
  try {
    const filters = getTaskFilters(req.user);
    const [total, pending, inProgress, completed] = await Promise.all([
      countTasks(filters),
      countTasks({ ...filters, status: "pending" }),
      countTasks({ ...filters, status: "in_progress" }),
      countTasks({ ...filters, status: "completed" }),
    ]);

    return res.status(200).json({
      role: req.user.role,
      total,
      pending,
      inProgress,
      completed,
    });
  } catch (err) {
    console.error("Get task stats failed:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const createTask = async (req, res) => {
  try {
    const { title, description, priority, assignedTo } = req.body;
    if (!isValidId(assignedTo)) {
      return res.status(400).json({ message: "Valid active user required" });
    }

    const assignedUser = await findUserById(assignedTo);
    if (
      !assignedUser ||
      assignedUser.role !== "member" ||
      assignedUser.blocked
    ) {
      return res.status(400).json({ message: "Valid active user required" });
    }

    const task = await insertTask({
      title,
      description,
      priority,
      assignedTo: assignedUser._id,
      createdBy: req.user._id,
    });

    return res.status(201).json({ task });
  } catch (err) {
    console.error("Create task failed:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const updateTaskStatus = async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({ message: "Invalid task ID" });
    }

    const task = await findTaskById(req.params.id);
    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    const isAdmin = req.user.role === "admin";
    const assignedUserId = task.assignedTo?._id || task.assignedTo;
    if (!isAdmin && String(assignedUserId) !== String(req.user._id)) {
      return res.status(403).json({ message: "Not allowed" });
    }

    if (!validStatuses.includes(req.body.status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    const updatedTask = await saveTaskStatus(req.params.id, req.body.status);
    return res.status(200).json({ task: updatedTask });
  } catch (err) {
    console.error("Update task status failed:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const deleteTask = async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({ message: "Invalid task ID" });
    }

    const deletedTask = await removeTask(req.params.id);
    if (!deletedTask) {
      return res.status(404).json({ message: "Task not found" });
    }

    return res.status(200).json({ message: "Deleted" });
  } catch (err) {
    console.error("Delete task failed:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
};
