import { createRouter, createWebHashHistory } from "vue-router";
import { useAuth } from "@/stores/auth";

const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: "/login", name: "login", component: () => import("@/views/auth/LoginView.vue"), meta: { title: "Вход", public: true } },
    { path: "/", name: "home", component: () => import("@/views/home/HomeView.vue"), meta: { title: "Обзор" } },
    { path: "/releases", name: "releases", component: () => import("@/views/releases/ReleasesView.vue"), meta: { title: "Релизы", permission: "releases.write" } },
    { path: "/users", name: "users", component: () => import("@/views/users/UsersView.vue"), meta: { title: "Пользователи", permission: "users.read" } },
    { path: "/roles", name: "roles", component: () => import("@/views/roles/RolesView.vue"), meta: { title: "Роли и права", permission: "roles.read" } },
    { path: "/licenses", name: "licenses", component: () => import("@/views/licenses/LicensesView.vue"), meta: { title: "Лицензии", permission: "licenses.manage" } },
    { path: "/:pathMatch(.*)*", redirect: "/" },
  ],
});
router.beforeEach(async (to) => {
  const auth = useAuth();
  await auth.restore();
  if (to.meta.public) return auth.signedIn && auth.hasConsoleAccess ? { name: "home" } : true;
  if (!auth.signedIn || !auth.hasConsoleAccess) { auth.clear(); return { name: "login" }; }
  if (typeof to.meta.permission === "string" && !auth.can(to.meta.permission)) return { name: "home" };
  return true;
});
router.afterEach(to => { document.title = "AniSeyra · " + String(to.meta.title || "Управление"); });
export default router;
