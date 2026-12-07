<script setup lang="ts">
import DataTable from "openvue/datatable";
import Column from "openvue/column";
import Select from "openvue/select";
import { computed, onMounted, ref, shallowRef, watch } from "vue";
import { useRoute } from "vue-router";
import { Plus, RefreshCw, KeyRound } from "@lucide/vue";
import { licensesApi, plansApi } from "@/api/licenses";
import { usersApi } from "@/api/users";
import { usePage } from "@/composables/usePage";
import { useTask } from "@/composables/useTask";
import { date } from "@/utils/format";
import type { License, LicensePlan, UserOption } from "@/types/api";
import PageHeader from "@/components/ui/PageHeader.vue";
import Button from "@/components/ui/Button.vue";
import Modal from "@/components/ui/Modal.vue";
import DataState from "@/components/ui/DataState.vue";
import Pagination from "@/components/ui/Pagination.vue";
import PlansPanel from "@/components/licenses/PlansPanel.vue";
import LicenseDetails from "@/components/licenses/LicenseDetails.vue";
import UserSelect from "@/components/ui/UserSelect.vue";

const route=useRoute();
function positive(value:unknown){const id=Number(value);return Number.isSafeInteger(id)&&id>0?id:0;}
const filter=ref(0),filterUser=shallowRef<UserOption|null>(null);
let filterGeneration=0;
const {items,offset,loading,error,limit,load}=usePage((limit,offset)=>licensesApi.list(limit,offset,filter.value));
const {busy,error:taskError,run}=useTask();
const tab=ref<"licenses"|"plans">("licenses");
const issueOpen=ref(false),detailsOpen=ref(false);
const owner=shallowRef<UserOption|null>(null),planId=ref<number|null>(null);
const plans=shallowRef<LicensePlan[]>([]);
const selected=shallowRef<License|null>(null);
const availablePlans=computed(()=>plans.value.filter(p=>p.enabled));
const statuses={active:"Активна",suspended:"Приостановлена",expired:"Истекла",revoked:"Отозвана"};
function applyFilter(user:UserOption|null){
  ++filterGeneration;
  filterUser.value=user;
  filter.value=user?.id??0;
  void load(0);
}
async function loadRouteFilter(value:unknown){
  const current=++filterGeneration;
  const id=positive(value);
  filterUser.value=null;
  filter.value=id;
  if(id){
    try{
      const result=await usersApi.options("",id);
      if(current!==filterGeneration)return;
      filterUser.value=result[0]??null;
      // Preserve the URL filter if the user was deleted; don't silently show all licenses.
    }catch{if(current!==filterGeneration)return;}
  }
  if(current===filterGeneration)void load(0);
}
watch(()=>route.query.userId,value=>void loadRouteFilter(value));
function openIssue(){
  taskError.value="";owner.value=filterUser.value;planId.value=null;issueOpen.value=true;
  void run(async()=>{plans.value=await plansApi.list();planId.value=availablePlans.value[0]?.id??null;});
}
function issue(){void run(async()=>{
  if(!owner.value||!positive(planId.value))throw new Error("Укажите владельца и тариф.");
  const result=await licensesApi.issue(owner.value.id,Number(planId.value));issueOpen.value=false;selected.value=result;detailsOpen.value=true;await load(0);
});}
function changed(license:License){selected.value=license;void load();}
onMounted(()=>void loadRouteFilter(route.query.userId));
</script>
<template>
  <PageHeader title="Лицензирование" description="Управление лицензиями AniSeyra, тарифами и устройствами.">
    <Button v-if="tab==='licenses'" :disabled="loading" @click="load()"><RefreshCw :size="16" /> Обновить</Button>
    <Button v-if="tab==='licenses'" variant="primary" @click="openIssue"><Plus :size="17" /> Выдать лицензию</Button>
  </PageHeader>
  <div class="actions mb-5"><Button :variant="tab==='licenses'?'primary':'secondary'" @click="tab='licenses'">Лицензии</Button><Button :variant="tab==='plans'?'primary':'secondary'" @click="tab='plans'">Тарифы</Button></div>
  <PlansPanel v-if="tab==='plans'" />
  <template v-else>
    <section class="panel">
      <header class="panel-heading"><div class="actions" style="align-items:flex-start"><UserSelect :model-value="filterUser" placeholder="Все пользователи" aria-label="Фильтр по пользователю" style="width:min(300px,70vw)" @update:model-value="applyFilter" /><Button v-if="filter" @click="applyFilter(null)">Сбросить</Button><span v-if="filter&&!filterUser" class="muted text-xs">Аккаунт #{{ filter }}</span></div><span class="muted text-xs">Лицензии принадлежат аккаунтам</span></header>
      <DataState :loading="loading" :error="error" :empty="items.length===0" empty-text="Лицензии не найдены" @retry="load()">
        <div class="table-wrap"><DataTable :value="items" data-key="id" size="small" row-hover class="admin-table">
  <Column header="Владелец"><template #body="{ data: license }"><div class="table-title">{{ license.login }}</div><div class="cell-sub">Аккаунт #{{ license.userId }} · лицензия #{{ license.id }}</div></template></Column>
  <Column header="Тариф"><template #body="{ data: license }">{{ license.planName }}</template></Column>
  <Column header="Срок действия"><template #body="{ data: license }">{{ license.expiresAt?date(license.expiresAt):'Бессрочно' }}</template></Column>
  <Column header="Устройства"><template #body="{ data: license }">{{ license.activeDevices }} / {{ license.maxDevices??'∞' }}</template></Column>
  <Column header="Статус"><template #body="{ data: license }"><span class="status" :class="{good:license.status==='active',bad:license.status==='revoked'||license.status==='expired'}">{{ statuses[license.status as License['status']] }}</span></template></Column>
  <Column header="" style="width:1%;white-space:nowrap"><template #body="{ data: license }"><Button variant="ghost" @click="selected=license;detailsOpen=true"><KeyRound :size="16" /> Управлять</Button></template></Column>
</DataTable></div>
      </DataState>
      <Pagination :offset="offset" :limit="limit" :count="items.length" :loading="loading" @change="load" />
    </section>
  </template>
  <Modal v-model:open="issueOpen" title="Выдать лицензию" description="Лицензия будет навсегда закреплена за указанным аккаунтом." :busy="busy">
    <form class="form" @submit.prevent="issue">
      <div class="field"><span>Пользователь</span><UserSelect v-if="issueOpen" v-model="owner" aria-label="Владелец лицензии" placeholder="Выберите пользователя" :disabled="busy" /></div>
      <label class="field"><span>Тариф</span><Select v-model="planId" :options="availablePlans" :option-label="(p: LicensePlan)=>p.name+' · '+(p.durationDays?p.durationDays+' дн.':'бессрочно')" option-value="id" placeholder="Выберите тариф" :disabled="busy" fluid /></label>
      <p v-if="!busy&&!availablePlans.length" class="notice">Создайте или включите тариф в разделе «Тарифы».</p>
      <p v-if="taskError" class="notice error" role="alert">{{ taskError }}</p>
      <div class="modal-actions"><Button :disabled="busy" @click="issueOpen=false">Отмена</Button><Button type="submit" variant="primary" :busy="busy" :disabled="!planId||!owner">Выдать</Button></div>
    </form>
  </Modal>
  <LicenseDetails v-model:open="detailsOpen" :license="selected" @changed="changed" @refresh="load()" />
</template>
