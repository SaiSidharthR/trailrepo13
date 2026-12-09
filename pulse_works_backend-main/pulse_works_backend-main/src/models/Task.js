import { supabase } from "../lib/supabase.js";

const taskSelection =
  "*, assignedUser:app_users!tasks_assigned_to_fkey(id, name, email)";

const mapTask = (row) =>
  row && {
    _id: row.id,
    title: row.title,
    description: row.description,
    priority: row.priority,
    status: row.status,
    assignedTo: row.assignedUser
      ? {
          _id: row.assignedUser.id,
          name: row.assignedUser.name,
          email: row.assignedUser.email,
        }
      : row.assigned_to,
    createdBy: row.created_by,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };

const throwIfError = ({ data, error }) => {
  if (error) throw error;
  return data;
};

function visibleTasksQuery(filters = {}) {
  let query = supabase.from("tasks").select(taskSelection);
  if (filters.assignedTo) {
    query = query.eq("assigned_to", filters.assignedTo);
  }
  if (filters.status) query = query.eq("status", filters.status);
  if (filters.priority) query = query.eq("priority", filters.priority);
  query = query.order("created_at", { ascending: false });
  if (filters.limit) query = query.limit(filters.limit);
  return query;
}

export async function listTasks(filters = {}) {
  const result = await visibleTasksQuery(filters);
  return throwIfError(result).map(mapTask);
}

export async function getTaskById(id) {
  const result = await supabase
    .from("tasks")
    .select(taskSelection)
    .eq("id", id)
    .maybeSingle();
  return mapTask(throwIfError(result));
}

export async function countTasks(filters = {}) {
  let query = supabase.from("tasks").select("id", { count: "exact", head: true });
  if (filters.assignedTo) query = query.eq("assigned_to", filters.assignedTo);
  if (filters.status) query = query.eq("status", filters.status);
  const { count, error } = await query;
  if (error) throw error;
  return count;
}

export async function createTask(task) {
  const result = await supabase
    .from("tasks")
    .insert({
      title: task.title,
      description: task.description,
      priority: task.priority || "medium",
      status: "pending",
      assigned_to: task.assignedTo,
      created_by: task.createdBy,
    })
    .select(taskSelection)
    .single();
  return mapTask(throwIfError(result));
}

export async function updateTaskStatus(id, status) {
  const result = await supabase
    .from("tasks")
    .update({ status })
    .eq("id", id)
    .select(taskSelection)
    .maybeSingle();
  return mapTask(throwIfError(result));
}

export async function deleteTask(id) {
  const result = await supabase
    .from("tasks")
    .delete()
    .eq("id", id)
    .select("id")
    .maybeSingle();
  return throwIfError(result);
}
