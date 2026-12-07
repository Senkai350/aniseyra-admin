<script setup lang="ts">
import { LoaderCircle } from "@lucide/vue";
withDefaults(defineProps<{ variant?: "primary" | "secondary" | "danger" | "ghost"; type?: "button" | "submit"; busy?: boolean; disabled?: boolean }>(), { variant: "secondary", type: "button" });
</script>
<template><button :type="type" class="button" :class="'button-'+variant" :disabled="disabled || busy" :aria-busy="busy || undefined"><LoaderCircle v-if="busy" class="spin" :size="16" /><slot /></button></template>
