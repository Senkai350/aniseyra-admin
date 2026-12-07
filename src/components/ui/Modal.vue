<script setup lang="ts">
import { DialogRoot, DialogPortal, DialogOverlay, DialogContent, DialogTitle, DialogDescription } from "reka-ui";
import { X } from "@lucide/vue";
defineProps<{ title: string; description: string; busy?: boolean; wide?: boolean }>();
const open = defineModel<boolean>("open", { required: true });
function change(value: boolean) { if (!value && !open.value) return; open.value = value; }
</script>
<template>
  <DialogRoot :open="open" @update:open="change">
    <DialogPortal>
      <DialogOverlay class="modal-overlay" />
      <DialogContent class="modal-content" :class="{ wide }" @escape-key-down="busy && $event.preventDefault()" @pointer-down-outside="busy && $event.preventDefault()">
        <header class="modal-heading"><div><DialogTitle as="h2">{{ title }}</DialogTitle><DialogDescription class="muted">{{ description }}</DialogDescription></div><button :disabled="busy" class="icon-button" aria-label="Закрыть" @click="open=false"><X :size="20" /></button></header>
        <slot />
      </DialogContent>
    </DialogPortal>
  </DialogRoot>
</template>
