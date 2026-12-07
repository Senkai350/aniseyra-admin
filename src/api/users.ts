import { json, request } from "./client";
import type { Credentials, User, Role, Permission, OK, UserOption } from "@/types/api";
export const usersApi = {
  async options(query = "", id = 0, signal?: AbortSignal): Promise<UserOption[]> {
    const params = new URLSearchParams({ q: query, limit: "30" });
    if (id > 0) params.set("id", String(id));
    const response = await request("/api/v1/users/options?" + params, { signal });
    return await response.json() as UserOption[];
  },
  list: (limit = 50, offset = 0) => json<User[]>("/users?limit=" + limit + "&offset=" + offset),
  get: (id: number) => json<User>("/users/" + id),
  create: (body: Credentials) => json<User>("/users", "POST", body),
  remove: (id: number) => json<OK>("/users/" + id, "DELETE"),
  assignRoles: (id: number, roleIds: number[]) => json<User>("/users/" + id + "/roles", "PUT", { roleIds }),
};
export const rolesApi = {
  list: () => json<Role[]>("/roles"),
  permissions: () => json<Permission[]>("/permissions"),
  create: (name: string, permissions: string[], color: string) => json<Role>("/roles", "POST", { name, permissions, color }),
  update: (id: number, name: string, permissions: string[], color: string) => json<Role>("/roles/" + id, "PUT", { name, permissions, color }),
  remove: (id: number) => json<OK>("/roles/" + id, "DELETE"),
};
