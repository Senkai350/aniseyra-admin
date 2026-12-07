<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { Package, Users, Shield, KeyRound, ArrowRight } from "@lucide/vue";
import { useAuth } from "@/stores/auth";
import { json } from "@/api/client";
import PageHeader from "@/components/ui/PageHeader.vue";

const auth = useAuth();
const health = ref<"checking" | "ok" | "error">("checking");
const cards = computed(() => [
  { to:"/releases", title:"Релизы", description:"Патчноуты, платформы, сборки и публикация обновлений.", icon:Package, allowed:auth.can("releases.write") },
  { to:"/users", title:"Пользователи", description:"Аккаунты, доступ и назначение ролей.", icon:Users, allowed:auth.can("users.read") },
  { to:"/roles", title:"Роли и права", description:"Политики доступа к разделам и операциям.", icon:Shield, allowed:auth.can("roles.read") },
  { to:"/licenses", title:"Лицензии", description:"Привязка ключей Keygate к аккаунтам и управление доступом.", icon:KeyRound, allowed:auth.can("licenses.manage") },
].filter(item=>item.allowed));
onMounted(async () => {
  try { const data = await json<{ status:string }>("/health", "GET", undefined, false); health.value = data.status === "ok" ? "ok" : "error"; }
  catch { health.value = "error"; }
});
</script>
<template>
  <PageHeader :title="'Здравствуйте, '+(auth.user?.login || '')" description="Панель управления AniSeyra">
    <span class="status" :class="{ good:health==='ok', bad:health==='error' }">{{ health==='ok' ? "API доступен" : health==='error' ? "API недоступен" : "Проверка API" }}</span>
  </PageHeader>
  <div class="home-grid">
    <RouterLink v-for="card in cards" :key="card.to" :to="card.to" class="home-link">
      <component :is="card.icon" :size="24" :stroke-width="1.7" />
      <div class="flex-1"><h2>{{ card.title }}</h2><p>{{ card.description }}</p></div>
      <ArrowRight :size="17" class="muted" />
    </RouterLink>
  </div>
</template>
