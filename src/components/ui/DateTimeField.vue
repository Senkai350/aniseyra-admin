<script setup lang="ts">
import { computed } from "vue";
import DatePicker from "openvue/datepicker";
defineProps<{disabled?:boolean}>();
const model=defineModel<string>({required:true});
const value=computed(()=>model.value?new Date(model.value):null);
function update(date:Date|Date[]|Array<Date|null>|null|undefined){
 if(!(date instanceof Date)||Number.isNaN(date.getTime())){model.value="";return;}
 model.value=new Date(date.getTime()-date.getTimezoneOffset()*60000).toISOString().slice(0,16);
}
</script>
<template><DatePicker :model-value="value" @update:model-value="update" :disabled="disabled" show-time hour-format="24" date-format="dd.mm.yy" :manual-input="false" show-icon show-clear fluid placeholder="Без ограничений" /></template>
