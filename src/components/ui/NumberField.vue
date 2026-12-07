<script setup lang="ts">
import { computed } from "vue";
import InputNumber from "openvue/inputnumber";
const props=defineProps<{min?:number;max?:number;placeholder?:string;disabled?:boolean}>();
const model=defineModel<string>({required:true});
const value=computed(()=>model.value===""?null:Number(model.value));
function update(v:number|null|undefined){model.value=v==null?"":String(v);}
</script>
<template><InputNumber :model-value="value" @update:model-value="update" :min="props.min" :max="props.max" :placeholder="props.placeholder" :disabled="props.disabled" :use-grouping="false" :max-fraction-digits="0" fluid /></template>
