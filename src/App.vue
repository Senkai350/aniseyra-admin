<script setup lang="ts">
import ConfirmDialog from "openvue/confirmdialog";
import { onMounted, onUnmounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useAuth } from "@/stores/auth";
import AdminLayout from "@/layouts/AdminLayout.vue";
const route = useRoute();
const router = useRouter();
const auth = useAuth();
function expired() { auth.clear(); void router.replace({ name: "login" }); }
onMounted(() => window.addEventListener("aniseyra:session-expired", expired));
onUnmounted(() => window.removeEventListener("aniseyra:session-expired", expired));
</script>
<template>
  <ConfirmDialog :draggable="false" />
  <RouterView v-if="route.meta.public" />
  <AdminLayout v-else-if="auth.signedIn"><RouterView /></AdminLayout>
  <div v-else class="centered">Загрузка…</div>
</template>
