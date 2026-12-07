import { computed, ref } from "vue";
import { defineStore } from "pinia";
import { authApi } from "@/api/auth";
import { readToken, writeToken } from "@/api/client";
import type { Credentials, User } from "@/types/api";

export const useAuth = defineStore("auth", () => {
  const user = ref<User | null>(null);
  const ready = ref(false);
  const signedIn = computed(() => user.value !== null);
  const admin = computed(() => user.value?.roles.includes("admin") ?? false);
  const can = (permission: string) => user.value?.permissions.includes(permission) ?? false;
  const hasConsoleAccess = computed(() => ["releases.write", "users.read", "roles.read", "licenses.manage"].some(can));
  function clear() { writeToken(null); user.value = null; ready.value = true; }
  async function restore() {
    if (ready.value) return;
    if (readToken()) {
      try { user.value = await authApi.me(); } catch { clear(); }
    }
    ready.value = true;
  }
  async function login(credentials: Credentials) {
    const result = await authApi.login(credentials);
    writeToken(result.token); user.value = result.user; ready.value = true;
    if (!hasConsoleAccess.value) {
      await logout();
      throw new Error("У аккаунта нет прав доступа к административной панели.");
    }
  }
  async function logout() { try { if (readToken()) await authApi.logout(); } finally { clear(); } }
  return { user, ready, signedIn, admin, can, hasConsoleAccess, restore, login, logout, clear };
});
