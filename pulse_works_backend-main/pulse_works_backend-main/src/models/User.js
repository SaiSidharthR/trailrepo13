import { supabase } from "../lib/supabase.js";

const mapUser = (row) =>
  row && {
    _id: row.id,
    name: row.name,
    email: row.email,
    passwordHash: row.password_hash,
    role: row.role,
    blocked: row.blocked,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };

const throwIfError = ({ data, error }) => {
  if (error) throw error;
  return data;
};

export async function findUserByEmail(email) {
  const result = await supabase
    .from("app_users")
    .select("*")
    .eq("email", email)
    .maybeSingle();
  return mapUser(throwIfError(result));
}

export async function findUserById(id) {
  const result = await supabase
    .from("app_users")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  return mapUser(throwIfError(result));
}

export async function listUsers() {
  const result = await supabase
    .from("app_users")
    .select("*")
    .order("created_at", { ascending: false });
  return throwIfError(result).map(mapUser);
}

export async function countUsers({ role, blocked } = {}) {
  let query = supabase.from("app_users").select("id", { count: "exact", head: true });
  if (role) query = query.eq("role", role);
  if (blocked !== undefined) query = query.eq("blocked", blocked);
  const { count, error } = await query;
  if (error) throw error;
  return count;
}

export async function createUser(user) {
  const result = await supabase
    .from("app_users")
    .insert({
      name: user.name,
      email: user.email,
      password_hash: user.passwordHash,
      role: user.role || "member",
      blocked: user.blocked || false,
    })
    .select("*")
    .single();
  return mapUser(throwIfError(result));
}

export async function updateUser(id, changes) {
  const values = {};
  if (changes.name !== undefined) values.name = changes.name;
  if (changes.blocked !== undefined) values.blocked = changes.blocked;

  const result = await supabase
    .from("app_users")
    .update(values)
    .eq("id", id)
    .select("*")
    .maybeSingle();
  return mapUser(throwIfError(result));
}

export async function deleteUser(id) {
  const result = await supabase
    .from("app_users")
    .delete()
    .eq("id", id)
    .select("*")
    .maybeSingle();
  return mapUser(throwIfError(result));
}
