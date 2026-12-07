<script setup lang="ts">
import { LoaderCircle, CircleAlert } from "@lucide/vue";
import Button from "./Button.vue";
defineProps<{ loading?: boolean; error?: string; empty?: boolean; emptyText?: string }>();
defineEmits<{ retry: [] }>();
</script>
<template>
  <div v-if="loading" class="state"><LoaderCircle class="spin" :size="22" /> Загрузка…</div>
  <div v-else-if="error" class="state"><CircleAlert :size="22" /><p>{{ error }}</p><Button @click="$emit('retry')">Повторить</Button></div>
  <div v-else-if="empty" class="state">{{ emptyText || "Пока нет записей" }}</div>
  <slot v-else />
</template>
