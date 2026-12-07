<script setup lang="ts">
import { CircleAlert } from "@lucide/vue";
import ProgressSpinner from "openvue/progressspinner";
import Button from "./Button.vue";
defineProps<{ loading?: boolean; error?: string; empty?: boolean; emptyText?: string }>();
defineEmits<{ retry: [] }>();
</script>
<template>
  <div v-if="loading" class="state"><ProgressSpinner style="width:24px;height:24px" stroke-width="4" /> Загрузка…</div>
  <div v-else-if="error" class="state"><CircleAlert :size="22" /><p>{{ error }}</p><Button @click="$emit('retry')">Повторить</Button></div>
  <div v-else-if="empty" class="state">{{ emptyText || "Пока нет записей" }}</div>
  <slot v-else />
</template>
