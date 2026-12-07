<script setup lang="ts">
import { ChevronLeft, ChevronRight } from "@lucide/vue";
import Button from "./Button.vue";
defineProps<{ offset: number; limit: number; count: number; loading?: boolean }>();
defineEmits<{ change: [number] }>();
</script>
<template><footer class="pagination"><span class="muted">Записи {{ count ? offset+1 : 0 }}–{{ offset+count }}</span><div class="actions"><Button :disabled="offset===0 || loading" @click="$emit('change', Math.max(0, offset-limit))"><ChevronLeft :size="16" /> Назад</Button><Button :disabled="count<limit || loading" @click="$emit('change', offset+limit)">Далее <ChevronRight :size="16" /></Button></div></footer></template>
