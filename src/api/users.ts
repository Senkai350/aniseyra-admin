import { json } from "./client";
import type { Credentials, User, Role, Permission, OK } from "@/types/api";
export const usersApi = {
  list: (limit = 50, offset = 0) => json<User[]>("/users?limit=" + limit + "&offset=" + offset),
  get: (id: number) => json<User>("/users/" + id),
  create: (body: Credentials) => json<User>("/users", "POST", body),
  remove: (id: number) => json<OK>("/users/" + id, "DELETE"),
  assignRoles: (id: number, roleIds: number[]) => json<User>("/users/" + id + "/roles", "PUT", { roleIds }),
};
export const rolesApi = {
  list: () => json<Role[]>("/roles"),
  permissions: () => json<Permission[]>("/permissions"),
  create: (name: string, permissions: string[]) => json<Role>("/roles", "POST", { name, permissions }),
  update: (id: number, name: string, permissions: string[]) => json<Role>("/roles/" + id, "PUT", { name, permissions }),
  remove: (id: number) => json<OK>("/roles/" + id, "DELETE"),
};
