<script setup lang="ts">
defineProps<{ title: string; description: string }>();
</script>
<template><header class="page-header"><div><h1>{{ title }}</h1><p class="muted">{{ description }}</p></div><div class="actions"><slot /></div></header></template>
