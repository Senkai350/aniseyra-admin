<script setup lang="ts">
import Dialog from "openvue/dialog";
defineProps<{ title: string; description: string; busy?: boolean; wide?: boolean }>();
const open = defineModel<boolean>("open", { required: true });
function change(value: boolean) { open.value = value; }
</script>
<template>
  <Dialog :visible="open" @update:visible="change" :header="title" modal block-scroll :draggable="false" :closable="!busy" :close-on-escape="!busy" :dismissable-mask="false" :style="{width:wide?'min(94vw,920px)':'min(94vw,560px)'}" :pt="{content:{class:'admin-dialog-content'}}">
    <p class="muted text-sm mb-5">{{ description }}</p>
    <slot />
  </Dialog>
</template>
