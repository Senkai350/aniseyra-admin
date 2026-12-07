import { json } from "./client";
import type { License, LicenseAction, LicensePlan, PlanInput, LicenseTerms, LicenseDevice, LicenseEvent, OK } from "@/types/api";
export const licensesApi = {
  list: (limit = 50, offset = 0, userId = 0) => json<License[]>("/licenses?limit=" + limit + "&offset=" + offset + "&userId=" + userId),
  issue: (userId: number, planId: number) => json<License>("/users/" + userId + "/licenses", "POST", { planId }),
  action: (id: number, action: LicenseAction) => json<License>("/licenses/" + id + "/action", "POST", { action }),
  terms: (id: number, body: LicenseTerms) => json<License>("/licenses/" + id + "/terms", "PUT", body),
  devices: (id: number) => json<LicenseDevice[]>("/licenses/" + id + "/devices"),
  revokeDevice: (id: number, deviceId: number) => json<OK>("/licenses/" + id + "/devices/" + deviceId, "DELETE"),
  events: (id: number, limit = 50, offset = 0) => json<LicenseEvent[]>("/licenses/" + id + "/events?limit=" + limit + "&offset=" + offset),
};
export const plansApi = {
  list: () => json<LicensePlan[]>("/license-plans"),
  create: (body: PlanInput) => json<LicensePlan>("/license-plans", "POST", body),
  update: (id: number, body: PlanInput) => json<LicensePlan>("/license-plans/" + id, "PUT", body),
};
