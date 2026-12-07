<script setup lang="ts">
import DataTable from "openvue/datatable";
import Column from "openvue/column";
import InputText from "openvue/inputtext";
import NumberField from "@/components/ui/NumberField.vue";
import Checkbox from "openvue/checkbox";
import Textarea from "openvue/textarea";
import { onMounted, reactive, ref, shallowRef } from "vue";
import { Plus, Pencil, RefreshCw } from "@lucide/vue";
import { plansApi } from "@/api/licenses";
import { message } from "@/api/client";
import { useTask } from "@/composables/useTask";
import type { LicensePlan, PlanInput } from "@/types/api";
import Button from "@/components/ui/Button.vue";
import Modal from "@/components/ui/Modal.vue";
import DataState from "@/components/ui/DataState.vue";

const emit=defineEmits<{changed:[]}>();
const plans=shallowRef<LicensePlan[]>([]);
const loading=ref(false), error=ref("");
const {busy,error:taskError,run}=useTask();
const open=ref(false),editing=shallowRef<LicensePlan|null>(null);
const form=reactive({name:"",description:"",duration:"",updates:"",devices:"3",features:"",enabled:true});
function number(value:string|number,max:number) {
  if(String(value).trim()==="")return undefined;
  const n=Number(value);if(!Number.isSafeInteger(n)||n<1||n>max)throw new Error("Укажите целое число от 1 до "+max+".");
  return n;
}
async function load(){loading.value=true;error.value="";try{plans.value=await plansApi.list();}catch(e){error.value=message(e);}finally{loading.value=false;}}
function edit(plan:LicensePlan|null){
  editing.value=plan;taskError.value="";
  Object.assign(form,{name:plan?.name||"",description:plan?.description||"",duration:plan?.durationDays?.toString()||"",updates:plan?.updatesDays?.toString()||"",devices:plan?plan.maxDevices?.toString()||"":"3",features:plan?.features.join("\n")||"",enabled:plan?.enabled??true});open.value=true;
}
function save(){void run(async()=>{
  const features=[...new Set(form.features.split(/[\s,]+/).filter(Boolean))];
  if(features.length>32||features.some(x=>!/^[a-z][a-z0-9_.-]{0,63}$/.test(x)))throw new Error("До 32 кодов функций: латиница, цифры, точка, дефис и подчёркивание.");
  const body:PlanInput={name:form.name.trim(),description:form.description,durationDays:number(form.duration,36500),updatesDays:number(form.updates,36500),maxDevices:number(form.devices,100),features,enabled:form.enabled};
  if(editing.value)await plansApi.update(editing.value.id,body);else await plansApi.create(body);
  open.value=false;await load();emit("changed");
});}
onMounted(()=>void load());
</script>
<template>
  <section class="panel">
    <header class="panel-heading"><div><h2>Тарифы</h2><p class="muted text-xs">Условия копируются в лицензию при выдаче.</p></div><div class="actions"><Button :disabled="loading" @click="load"><RefreshCw :size="16" /> Обновить</Button><Button variant="primary" @click="edit(null)"><Plus :size="16" /> Создать тариф</Button></div></header>
    <DataState :loading="loading" :error="error" :empty="plans.length===0" @retry="load">
      <div class="table-wrap"><DataTable :value="plans" data-key="id" size="small" row-hover class="admin-table">
  <Column header="Тариф"><template #body="{ data: plan }"><div class="table-title">{{ plan.name }}</div><div class="cell-sub">{{ plan.description }}</div></template></Column>
  <Column header="Действие"><template #body="{ data: plan }">{{ plan.durationDays===undefined?'Бессрочно':plan.durationDays+' дн.' }}</template></Column>
  <Column header="Обновления"><template #body="{ data: plan }">{{ plan.updatesDays===undefined?'Без ограничений':plan.updatesDays+' дн.' }}</template></Column>
  <Column header="Устройства"><template #body="{ data: plan }">{{ plan.maxDevices??'∞' }}</template></Column>
  <Column header="Функции"><template #body="{ data: plan }"><span v-for="feature in plan.features" :key="feature" class="tag">{{ feature }}</span><span v-if="!plan.features.length" class="muted">—</span></template></Column>
  <Column header="Выдача"><template #body="{ data: plan }"><span class="status" :class="{good:plan.enabled,bad:!plan.enabled}">{{ plan.enabled?'Разрешена':'Отключена' }}</span></template></Column>
  <Column header="" style="width:1%;white-space:nowrap"><template #body="{ data: plan }"><Button variant="ghost" @click="edit(plan)"><Pencil :size="16" /> Изменить</Button></template></Column>
</DataTable></div>
    </DataState>
  </section>
  <Modal v-model:open="open" :title="editing?'Изменить тариф':'Новый тариф'" description="Пустые числовые поля означают отсутствие ограничения." :busy="busy">
    <form class="form" @submit.prevent="save">
      <label class="field"><span>Название</span><InputText v-model="form.name" required maxlength="64" :disabled="busy"  /></label>
      <label class="field"><span>Описание</span><Textarea v-model="form.description" maxlength="2000" :disabled="busy"  /></label>
      <div class="field-row"><label class="field"><span>Срок лицензии (дней)</span><NumberField v-model="form.duration" :min="1" :max="36500" placeholder="Бессрочно" :disabled="busy"  /></label><label class="field"><span>Срок обновлений (дней)</span><NumberField v-model="form.updates" :min="1" :max="36500" placeholder="Без ограничений" :disabled="busy"  /></label></div>
      <label class="field"><span>Максимум устройств</span><NumberField v-model="form.devices" :min="1" :max="100" placeholder="Без ограничений" :disabled="busy"  /></label>
      <label class="field"><span>Коды функций</span><Textarea v-model="form.features" placeholder="premium&#10;downloads" :disabled="busy"  /><small>Необязательно, по одному коду на строку.</small></label>
      <label class="flex items-center gap-2"><Checkbox v-model="form.enabled" :disabled="busy"  binary /> Разрешить выдачу новых лицензий</label>
      <p v-if="taskError" class="notice error" role="alert">{{ taskError }}</p>
      <div class="modal-actions"><Button :disabled="busy" @click="open=false">Отмена</Button><Button type="submit" variant="primary" :busy="busy">Сохранить</Button></div>
    </form>
  </Modal>
</template>
