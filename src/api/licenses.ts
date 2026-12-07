import { json } from "./client";
import type { License, LicenseAction } from "@/types/api";
export const licensesApi = {
  list: (limit = 50, offset = 0, userId = 0) => json<License[]>("/licenses?limit=" + limit + "&offset=" + offset + "&userId=" + userId),
  bind: (userId: number, key: string) => json<License>("/users/" + userId + "/licenses", "POST", { key }),
  action: (id: number, action: LicenseAction) => json<License>("/licenses/" + id + "/action", "POST", { action }),
};
