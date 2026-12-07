<script setup lang="ts">
import DataTable from "openvue/datatable";
import Column from "openvue/column";
import NumberField from "@/components/ui/NumberField.vue";
import DateTimeField from "@/components/ui/DateTimeField.vue";
import { useConfirmAction } from "@/composables/useConfirm";
import { ref, shallowRef, watch, reactive } from "vue";
import { licensesApi } from "@/api/licenses";
import { useTask } from "@/composables/useTask";
import { date } from "@/utils/format";
import type { License, LicenseAction, LicenseDevice, LicenseEvent } from "@/types/api";
import Modal from "@/components/ui/Modal.vue";
import Button from "@/components/ui/Button.vue";
const props=defineProps<{license:License|null}>();
const emit=defineEmits<{changed:[License];refresh:[]}>();
const open=defineModel<boolean>("open",{required:true});
const {busy,error,run}=useTask();
const devices=shallowRef<LicenseDevice[]>([]), events=shallowRef<LicenseEvent[]>([]);
const eventOffset=ref(0);
const editTerms=ref(false);
const form=reactive({expires:"",updates:"",devices:""});
function localDate(value?:string){if(!value)return "";const d=new Date(value);return new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,16);}
function iso(value:string){if(!value)return undefined;const d=new Date(value);if(Number.isNaN(d.getTime()))throw new Error("Некорректная дата");return d.toISOString();}
async function refresh(){
  if(!props.license)return;
  const id=props.license.id;
  const [d,e]=await Promise.all([licensesApi.devices(id),licensesApi.events(id,50,eventOffset.value)]);
  if(props.license?.id===id){devices.value=d;events.value=e;}
}
watch(open,value=>{if(value){editTerms.value=false;error.value="";devices.value=[];events.value=[];eventOffset.value=0;void run(refresh);}});
async function action(action:LicenseAction){
  const l=props.license;if(!l)return;
  if(action==="revoke"&&!await confirmAction("Безвозвратно отозвать лицензию #"+l.id+"?"))return;
  void run(async()=>{emit("changed",await licensesApi.action(l.id,action));await refresh();});
}
function startTerms(){const l=props.license;if(!l)return;Object.assign(form,{expires:localDate(l.expiresAt),updates:localDate(l.updatesUntil),devices:l.maxDevices?.toString()||""});editTerms.value=true;}
function saveTerms(){const l=props.license;if(!l)return;void run(async()=>{
  const maxDevices=String(form.devices).trim()===""?undefined:Number(form.devices);
  if(maxDevices!==undefined&&(!Number.isSafeInteger(maxDevices)||maxDevices<1||maxDevices>100))throw new Error("Лимит устройств: от 1 до 100.");
  emit("changed",await licensesApi.terms(l.id,{expiresAt:iso(form.expires),updatesUntil:iso(form.updates),maxDevices}));editTerms.value=false;await refresh();
});}
async function revokeDevice(device:LicenseDevice){const l=props.license;if(!l||!await confirmAction("Отозвать устройство "+device.label+"?"))return;
  void run(async()=>{await licensesApi.revokeDevice(l.id,device.id);emit("refresh");await refresh();});}
function pageEvents(offset:number){eventOffset.value=offset;void run(refresh);}
const actionLabels:Record<string,string>={issued:"Выдана лицензия",suspend:"Приостановлена",reinstate:"Восстановлена",revoke:"Отозвана",terms_updated:"Изменены условия",device_activated:"Активировано устройство",device_revoked:"Отозвано устройство",account_deleted:"Удалён аккаунт"};
const confirmAction = useConfirmAction();
</script>
<template>
  <Modal v-model:open="open" :title="'Лицензия #'+(license?.id||'')" :description="'Владелец: '+(license?.login||'')" :busy="busy" wide>
    <div v-if="license" class="section-stack">
      <dl class="detail-grid"><div><dt>Тариф</dt><dd>{{ license.planName }}</dd></div><div><dt>Статус</dt><dd>{{ license.status }}</dd></div><div><dt>Истекает</dt><dd>{{ license.expiresAt?date(license.expiresAt):'Бессрочно' }}</dd></div><div><dt>Обновления до</dt><dd>{{ license.updatesUntil?date(license.updatesUntil):'Без ограничений' }}</dd></div><div><dt>Устройства</dt><dd>{{ devices.filter(d=>!d.revokedAt).length }} / {{ license.maxDevices??'∞' }}</dd></div><div><dt>Выдана</dt><dd>{{ date(license.createdAt) }}</dd></div></dl>
      <div class="actions" v-if="license.status!=='revoked'"><Button :disabled="busy" @click="startTerms">Изменить условия</Button><Button v-if="license.status==='active'" :disabled="busy" @click="action('suspend')">Приостановить</Button><Button v-if="license.status==='suspended'" :disabled="busy" @click="action('reinstate')">Восстановить</Button><Button variant="danger" :disabled="busy" @click="action('revoke')">Отозвать лицензию</Button></div>
      <form v-if="editTerms" class="form panel panel-content" @submit.prevent="saveTerms">
        <p class="muted">Пустые поля снимают соответствующее ограничение. Изменение условий отзывает текущие онлайн-токены устройств.</p>
        <div class="field-row"><label class="field"><span>Срок действия (местное время)</span><DateTimeField v-model="form.expires" :disabled="busy" /></label><label class="field"><span>Обновления до</span><DateTimeField v-model="form.updates" :disabled="busy" /></label></div>
        <label class="field"><span>Лимит устройств</span><NumberField v-model="form.devices" :min="1" :max="100" placeholder="Без ограничений" :disabled="busy"  /></label>
        <div class="modal-actions"><Button :disabled="busy" @click="editTerms=false">Отмена</Button><Button type="submit" variant="primary" :busy="busy">Сохранить</Button></div>
      </form>
      <p v-if="error" class="notice error" role="alert">{{ error }}</p>
      <section class="panel"><header class="panel-heading"><h3>Устройства</h3></header><div v-if="!devices.length" class="state">{{ busy?'Загрузка…':'Нет устройств' }}</div><div v-else class="table-wrap"><DataTable :value="devices" data-key="id" size="small" row-hover class="admin-table">
  <Column header="Устройство"><template #body="{ data: d }"><div class="table-title">{{ d.label }}</div><div class="hash">{{ d.publicKey.slice(0,16) }}…</div></template></Column>
  <Column header="Платформа"><template #body="{ data: d }">{{ d.platform }}</template></Column>
  <Column header="Последняя активация"><template #body="{ data: d }">{{ date(d.lastSeenAt) }}</template></Column>
  <Column header="Статус"><template #body="{ data: d }"><span class="status" :class="{good:!d.revokedAt,bad:!!d.revokedAt}">{{ d.revokedAt?'Отозвано':'Активировано' }}</span></template></Column>
  <Column header="" style="width:1%;white-space:nowrap"><template #body="{ data: d }"><Button v-if="!d.revokedAt" variant="danger" :disabled="busy" @click="revokeDevice(d)">Отозвать</Button></template></Column>
</DataTable></div></section>
      <section class="panel"><header class="panel-heading"><h3>История действий</h3></header><div v-if="!events.length" class="state">Нет событий</div><div v-else class="table-wrap"><DataTable :value="events" data-key="id" size="small" row-hover class="admin-table">
  <Column header="Время"><template #body="{ data: e }">{{ date(e.createdAt) }}</template></Column>
  <Column header="Действие"><template #body="{ data: e }">{{ actionLabels[e.action]||e.action }}</template></Column>
  <Column header="Автор (ID)"><template #body="{ data: e }">{{ e.actorId??'Система' }}</template></Column>
</DataTable></div><footer class="pagination"><Button :disabled="busy||eventOffset===0" @click="pageEvents(Math.max(0,eventOffset-50))">Назад</Button><Button :disabled="busy||events.length<50" @click="pageEvents(eventOffset+50)">Далее</Button></footer></section>
    </div>
  </Modal>
</template>
