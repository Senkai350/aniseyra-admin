<script setup lang="ts">
import { computed } from "vue";
import OpenButton from "openvue/button";
const props = withDefaults(defineProps<{ variant?: "primary" | "secondary" | "danger" | "ghost"; type?: "button" | "submit"; busy?: boolean; disabled?: boolean }>(), { variant: "secondary", type: "button" });
const severity = computed(() => props.variant === "primary" ? undefined : props.variant === "danger" ? "danger" : "secondary");
</script>
<template>
  <OpenButton :type="type" :severity="severity" :variant="variant==='ghost'?'text':variant==='danger'?'outlined':undefined" size="small" :loading="busy" :disabled="disabled || busy">
    <slot />
  </OpenButton>
</template>
