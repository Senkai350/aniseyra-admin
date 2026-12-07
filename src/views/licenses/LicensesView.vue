<script setup lang="ts">
import { computed, onMounted, ref, shallowRef, watch } from "vue";
import { useRoute } from "vue-router";
import { Plus, RefreshCw, KeyRound, Shield } from "@lucide/vue";
import { useAuth } from "@/stores/auth";
import { licensesApi } from "@/api/licenses";
import { usersApi } from "@/api/users";
import { usePage } from "@/composables/usePage";
import { useTask } from "@/composables/useTask";
import { date } from "@/utils/format";
import type { License, LicenseAction, User } from "@/types/api";
import PageHeader from "@/components/ui/PageHeader.vue";
import Button from "@/components/ui/Button.vue";
import Modal from "@/components/ui/Modal.vue";
import DataState from "@/components/ui/DataState.vue";
import Pagination from "@/components/ui/Pagination.vue";

const auth=useAuth(),route=useRoute();
function positive(value:unknown){const id=Number(value);return Number.isSafeInteger(id)&&id>0?id:0;}
const filter=ref(positive(route.query.userId));
const filterText=ref(filter.value?String(filter.value):"");
const {items,offset,loading,error,limit,load}=usePage((limit,offset)=>licensesApi.list(limit,offset,filter.value));
const {busy,error:taskError,run}=useTask();
const bindOpen=ref(false),actionOpen=ref(false);
const userId=ref<number|null>(null),key=ref("");
const users=shallowRef<User[]>([]);
const chosen=shallowRef<License|null>(null);
const action=ref<LicenseAction>("disable");
const chosenUser=computed(()=>users.value.find(u=>u.id===userId.value));
const actions:{value:LicenseAction;label:string;description:string}[]=[
  {value:"disable",label:"Отключить локально",description:"Сразу запретить доступ к AniSeyra, не меняя лицензию у провайдера."},
  {value:"enable",label:"Включить локально",description:"Включить, только если Keygate подтверждает действительность."},
  {value:"suspend",label:"Приостановить в Keygate",description:"Приостановить лицензию у провайдера и отключить в AniSeyra."},
  {value:"reinstate",label:"Восстановить в Keygate",description:"Восстановить у провайдера и включить после проверки."},
  {value:"revoke",label:"Отозвать в Keygate",description:"Отозвать лицензию у провайдера и отключить доступ."},
];
const actionDescription=computed(()=>actions.find(a=>a.value===action.value)?.description);
function applyFilter(){filter.value=positive(filterText.value);filterText.value=filter.value?String(filter.value):"";void load(0);}
watch(()=>route.query.userId,value=>{filter.value=positive(value);filterText.value=filter.value?String(filter.value):"";void load(0);});
function openBind(){
  taskError.value="";key.value="";userId.value=filter.value||null;bindOpen.value=true;
  if(auth.can("users.read"))void usersApi.list(200,0).then(result=>{users.value=result;}).catch(()=>{users.value=[];});
}
function bind(){void run(async()=>{
  if(!positive(userId.value))throw new Error("Укажите ID существующего пользователя.");
  await licensesApi.bind(Number(userId.value),key.value.trim());key.value="";bindOpen.value=false;await load(0);
});}
function openAction(license:License){chosen.value=license;action.value=license.enabled?"disable":"enable";taskError.value="";actionOpen.value=true;}
function saveAction(){const license=chosen.value;if(!license)return;
  if(action.value==="revoke"&&!window.confirm("Отозвать лицензию аккаунта "+license.login+" в Keygate?"))return;
  void run(async()=>{await licensesApi.action(license.id,action.value);actionOpen.value=false;await load();});
}
onMounted(()=>void load());
</script>
<template>
  <PageHeader title="Лицензии" description="Keygate · обязательная привязка лицензии к одному аккаунту AniSeyra.">
    <Button :disabled="loading" @click="load()"><RefreshCw :size="16" /> Обновить</Button>
    <Button variant="primary" @click="openBind"><Plus :size="17" /> Привязать ключ</Button>
  </PageHeader>
  <p class="notice mb-4 flex items-start gap-2"><Shield :size="18" class="shrink-0" /> Ключи создаются в Keygate. После привязки ключ хранится зашифрованным и не может быть назначен другому аккаунту.</p>
  <p v-if="taskError&&!bindOpen&&!actionOpen" class="notice error mb-4" role="alert">{{ taskError }}</p>
  <section class="panel">
    <header class="panel-heading"><form class="actions" @submit.prevent="applyFilter"><input v-model="filterText" type="number" min="1" placeholder="ID пользователя" aria-label="Фильтр по пользователю" style="width:190px" /><Button type="submit">Найти</Button><Button v-if="filter" @click="filterText='';applyFilter()">Сбросить</Button></form><span class="muted text-xs">Статус локального доступа</span></header>
    <DataState :loading="loading" :error="error" :empty="items.length===0" empty-text="Лицензии не найдены" @retry="load()">
      <div class="table-wrap"><table><thead><tr><th>ID</th><th>Владелец</th><th>Лицензия Keygate</th><th>Статус</th><th>Обновлена</th><th></th></tr></thead><tbody>
        <tr v-for="license in items" :key="license.id"><td class="muted">#{{ license.id }}</td><td><div class="table-title">{{ license.login }}</div><div class="cell-sub">Пользователь #{{ license.userId }}</div></td>
          <td><div class="hash">{{ license.externalId }}</div><div class="cell-sub">План: {{ license.planId }}</div></td>
          <td><span class="status" :class="{good:license.enabled,bad:!license.enabled}">{{ license.enabled?'Разрешена':'Отключена' }}</span></td><td class="muted">{{ date(license.updatedAt) }}</td>
          <td><Button variant="ghost" @click="openAction(license)"><KeyRound :size="16" /> Управлять</Button></td>
        </tr>
      </tbody></table></div>
    </DataState>
    <Pagination :offset="offset" :limit="limit" :count="items.length" :loading="loading" @change="load" />
  </section>
  <Modal v-model:open="bindOpen" title="Привязать лицензию" description="Используйте существующий ключ Keygate. Операция активирует лицензию для конкретного аккаунта." :busy="busy">
    <form class="form" @submit.prevent="bind">
      <label class="field"><span>ID пользователя</span><input v-model.number="userId" type="number" min="1" required list="license-users" :disabled="busy" /><datalist id="license-users"><option v-for="user in users" :key="user.id" :value="user.id">{{ user.login }}</option></datalist><small>{{ chosenUser ? "Владелец: "+chosenUser.login : "ID указан в разделе пользователей." }}</small></label>
      <label class="field"><span>Ключ Keygate</span><input v-model="key" type="password" required minlength="8" maxlength="256" placeholder="KG-…" autocomplete="off" :disabled="busy" /></label>
      <p class="notice">Проверьте владельца перед сохранением. Повторная привязка к другому аккаунту запрещена.</p>
      <p v-if="taskError" class="notice error" role="alert">{{ taskError }}</p>
      <div class="modal-actions"><Button :disabled="busy" @click="bindOpen=false;key=''">Отмена</Button><Button type="submit" variant="primary" :busy="busy">Привязать</Button></div>
    </form>
  </Modal>
  <Modal v-model:open="actionOpen" title="Управление лицензией" :description="'Владелец: '+(chosen?.login||'')" :busy="busy">
    <form class="form" @submit.prevent="saveAction">
      <div class="hash">{{ chosen?.externalId }}</div>
      <label class="field"><span>Действие</span><select v-model="action" :disabled="busy"><option v-for="a in actions" :key="a.value" :value="a.value">{{ a.label }}</option></select></label>
      <p class="notice">{{ actionDescription }}</p>
      <p v-if="taskError" class="notice error" role="alert">{{ taskError }}</p>
      <div class="modal-actions"><Button :disabled="busy" @click="actionOpen=false">Отмена</Button><Button type="submit" :variant="action==='revoke'?'danger':'primary'" :busy="busy">Выполнить</Button></div>
    </form>
  </Modal>
</template>
