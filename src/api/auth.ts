import { json } from "./client";
import type { Credentials, LoginResult, User, OK } from "@/types/api";
export const authApi = {
  login: (body: Credentials) => json<LoginResult>("/auth/login", "POST", body, false),
  me: () => json<User>("/auth/me"),
  logout: () => json<OK>("/auth/logout", "POST"),
};
