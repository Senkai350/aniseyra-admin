<script setup lang="ts">
import IconButton from "openvue/button";
import { computed, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { House, Package, Users, Shield, KeyRound, Power, Menu } from "@lucide/vue";
import { useAuth } from "@/stores/auth";
const auth = useAuth();
const route = useRoute();
const router = useRouter();
const mobile = ref(false);
const navigation = computed(() => [
  { to: "/", name: "Обзор", icon: House, allowed: true },
  { to: "/releases", name: "Релизы", icon: Package, allowed: auth.can("releases.write") },
  { to: "/users", name: "Пользователи", icon: Users, allowed: auth.can("users.read") },
  { to: "/roles", name: "Роли и права", icon: Shield, allowed: auth.can("roles.read") },
  { to: "/licenses", name: "Лицензии", icon: KeyRound, allowed: auth.can("licenses.manage") },
].filter(item => item.allowed));
async function logout() { try { await auth.logout(); } catch { /* local session was cleared */ } finally { await router.replace("/login"); } }
</script>
<template>
  <div class="shell">
    <button v-if="mobile" class="mobile-backdrop" aria-label="Закрыть меню" @click="mobile=false"></button>
    <aside class="sidebar" :class="{ 'mobile-open': mobile }">
      <RouterLink class="brand" to="/" @click="mobile=false"><span class="brand-mark">A</span><span>AniSeyra<small>Администрирование</small></span></RouterLink>
      <div class="nav-caption">УПРАВЛЕНИЕ</div>
      <nav aria-label="Основное меню">
        <RouterLink v-for="item in navigation" :key="item.to" :to="item.to" class="nav-item" exact-active-class="active" @click="mobile=false">
          <component :is="item.icon" :size="18" :stroke-width="1.8" />{{ item.name }}
        </RouterLink>
      </nav>
      <div class="sidebar-footer">
        <div class="identity"><span class="avatar">{{ auth.user?.login.slice(0,2).toUpperCase() }}</span><div><strong>{{ auth.user?.login }}</strong><small>{{ auth.user?.roles.join(", ") }}</small></div></div>
        <IconButton  aria-label="Выйти" title="Выйти" @click="logout" type="button" severity="secondary" variant="text" size="small"><Power :size="18" /></IconButton>
      </div>
    </aside>
    <div class="workspace">
      <header class="topbar"><IconButton class="mobile-menu" aria-label="Открыть меню" @click="mobile=true" type="button" severity="secondary" variant="text" size="small"><Menu :size="22" /></IconButton><span class="muted">AniSeyra</span><span class="muted">/</span><strong>{{ route.meta.title }}</strong><span class="topbar-spacer"></span><span class="topbar-user"><Shield :size="15" /> {{ auth.admin ? "Администратор" : "Оператор" }}</span></header>
      <main class="main"><slot /></main>
    </div>
  </div>
</template>
