<script setup lang="ts">
import DataTable from "openvue/datatable";
import Column from "openvue/column";
import InputText from "openvue/inputtext";
import Checkbox from "openvue/checkbox";
import { useConfirmAction } from "@/composables/useConfirm";
import IconButton from "openvue/button";
import { onMounted, ref, shallowRef } from "vue";
import { Plus, Pencil, Trash2, RefreshCw, Lock } from "@lucide/vue";
import { useAuth } from "@/stores/auth";
import { rolesApi } from "@/api/users";
import { message } from "@/api/client";
import { useTask } from "@/composables/useTask";
import type { Role, Permission } from "@/types/api";
import { date } from "@/utils/format";
import PageHeader from "@/components/ui/PageHeader.vue";
import Button from "@/components/ui/Button.vue";
import Modal from "@/components/ui/Modal.vue";
import DataState from "@/components/ui/DataState.vue";

const auth=useAuth();
const roles=shallowRef<Role[]>([]), permissions=shallowRef<Permission[]>([]);
const loading=ref(false), error=ref("");
const {busy,error:taskError,run}=useTask();
const open=ref(false), editing=shallowRef<Role|null>(null);
const name=ref(""), color=ref("#8b8b94"), selected=ref<string[]>([]);
const descriptions:Record<string,string>={"users.read":"Просмотр пользователей","users.write":"Создание и удаление пользователей","roles.read":"Просмотр ролей и прав","roles.write":"Администрирование ролей (встроенное)","releases.write":"Создание, загрузка и публикация релизов","licenses.manage":"Управление лицензиями"};
function builtin(role:Role){return ["admin","user"].includes(role.name);}
async function load(){
  loading.value=true;error.value="";
  try{[roles.value,permissions.value]=await Promise.all([rolesApi.list(),rolesApi.permissions()]);}
  catch(e){error.value=message(e);}finally{loading.value=false;}
}
function edit(role:Role|null){editing.value=role;name.value=role?.name||"";color.value=role?.color||"#8b8b94";selected.value=[...(role?.permissions||[])];taskError.value="";open.value=true;}
function save(){void run(async()=>{
  if(editing.value)await rolesApi.update(editing.value.id,name.value.trim(),selected.value,color.value);
  else await rolesApi.create(name.value.trim(),selected.value,color.value);
  open.value=false;await load();
});}
async function remove(role:Role){if(!await confirmAction("Удалить роль "+role.name+"? Она будет снята со всех пользователей."))return;void run(async()=>{await rolesApi.remove(role.id);await load();});}
onMounted(()=>void load());
const confirmAction = useConfirmAction();
</script>
<template>
  <PageHeader title="Роли и права" description="Настройка RBAC: роли объединяют права доступа и назначаются аккаунтам.">
    <Button :disabled="loading" @click="load()"><RefreshCw :size="16" /> Обновить</Button>
    <Button v-if="auth.admin" variant="primary" @click="edit(null)"><Plus :size="17" /> Новая роль</Button>
  </PageHeader>
  <p v-if="taskError&&!open" class="notice error mb-4" role="alert">{{ taskError }}</p>
  <div class="section-stack">
    <section class="panel">
      <header class="panel-heading"><h2>Роли</h2><span class="muted text-xs">Системные роли защищены</span></header>
      <DataState :loading="loading" :error="error" :empty="roles.length===0" @retry="load()">
        <div class="table-wrap"><DataTable :value="roles" data-key="id" size="small" row-hover class="admin-table">
  <Column header="Роль"><template #body="{ data: role }"><div class="actions table-title"><span :style="{backgroundColor:role.color,width:'11px',height:'11px',borderRadius:'50%',display:'inline-block'}" />{{ role.name }}<Lock v-if="builtin(role)" :size="14" class="muted" /></div></template></Column>
  <Column header="Права"><template #body="{ data: role }"><span v-for="permission in role.permissions" :key="permission" class="tag">{{ permission }}</span><span v-if="role.permissions.length===0" class="muted">Нет специальных прав</span></template></Column>
  <Column header="Обновлена" body-class="muted"><template #body="{ data: role }">{{ date(role.updatedAt) }}</template></Column>
  <Column header="Действия"><template #body="{ data: role }"><div v-if="auth.admin&&!builtin(role)" class="actions"><Button variant="ghost" :disabled="busy" @click="edit(role)"><Pencil :size="16" /> Изменить</Button><IconButton  aria-label="Удалить роль" title="Удалить" :disabled="busy" @click="remove(role)" type="button" severity="secondary" variant="text" size="small"><Trash2 :size="17" /></IconButton></div><span v-else class="muted">—</span></template></Column>
</DataTable></div>
      </DataState>
    </section>
    <section class="panel"><header class="panel-heading"><h2>Справочник прав</h2></header><div class="table-wrap"><DataTable :value="permissions" data-key="name" size="small" row-hover class="admin-table">
  <Column header="Код" body-class="table-title"><template #body="{ data: permission }">{{ permission.name }}</template></Column>
  <Column header="Назначение" body-class="muted"><template #body="{ data: permission }">{{ descriptions[permission.name]||permission.name }}</template></Column>
</DataTable></div></section>
  </div>
  <Modal v-model:open="open" :title="editing?'Редактировать роль':'Создать роль'" description="Выберите доступные права. Управление ролями зарезервировано для администраторов." :busy="busy">
    <form class="form" @submit.prevent="save">
      <label class="field"><span>Название роли</span><InputText v-model="name" required maxlength="64" pattern="[a-z][a-z0-9_.\-]*" placeholder="release_manager" :disabled="busy"  /></label>
      <label class="field"><span>Цвет роли</span><div class="actions"><input v-model="color" type="color" :disabled="busy" aria-label="Цвет роли" style="width:48px;height:36px;padding:3px" /><span class="hash">{{color}}</span></div></label>
      <div class="field"><span>Права</span><label v-for="permission in permissions.filter(p=>p.name!=='roles.write')" :key="permission.name" class="flex items-start gap-2"><Checkbox v-model="selected" :value="permission.name" :disabled="busy"  /><div>{{ permission.name }}<small class="block">{{ descriptions[permission.name]||permission.name }}</small></div></label></div>
      <p v-if="taskError" class="notice error" role="alert">{{ taskError }}</p>
      <div class="modal-actions"><Button :disabled="busy" @click="open=false">Отмена</Button><Button type="submit" variant="primary" :busy="busy">Сохранить</Button></div>
    </form>
  </Modal>
</template>
