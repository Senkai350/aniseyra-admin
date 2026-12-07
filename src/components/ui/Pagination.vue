<script setup lang="ts">
import Paginator from "openvue/paginator";
const props = defineProps<{ offset: number; limit: number; count: number; loading?: boolean }>();
const emit = defineEmits<{ change: [number] }>();
function change(event: {first:number}) { if(!props.loading && event.first!==props.offset)emit("change",event.first); }
</script>
<template>
  <footer class="pagination" :aria-busy="loading">
    <span class="muted">Записи {{ count ? offset+1 : 0 }}–{{ offset+count }}</span>
    <!-- API provides offset/limit, not total count. Only expose previous/next. -->
    <Paginator :first="offset" :rows="limit" :total-records="offset+count+(count===limit?1:0)" template="PrevPageLink NextPageLink" @page="change" />
  </footer>
</template>
