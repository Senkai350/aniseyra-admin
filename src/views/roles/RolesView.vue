<script setup lang="ts">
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
const name=ref(""), selected=ref<string[]>([]);
const descriptions:Record<string,string>={"users.read":"Просмотр пользователей","users.write":"Создание и удаление пользователей","roles.read":"Просмотр ролей и прав","roles.write":"Администрирование ролей (встроенное)","releases.write":"Создание, загрузка и публикация релизов","licenses.manage":"Управление лицензиями"};
function builtin(role:Role){return ["admin","user"].includes(role.name);}
async function load(){
  loading.value=true;error.value="";
  try{[roles.value,permissions.value]=await Promise.all([rolesApi.list(),rolesApi.permissions()]);}
  catch(e){error.value=message(e);}finally{loading.value=false;}
}
function edit(role:Role|null){editing.value=role;name.value=role?.name||"";selected.value=[...(role?.permissions||[])];taskError.value="";open.value=true;}
function save(){void run(async()=>{
  if(editing.value)await rolesApi.update(editing.value.id,name.value.trim(),selected.value);
  else await rolesApi.create(name.value.trim(),selected.value);
  open.value=false;await load();
});}
function remove(role:Role){if(!window.confirm("Удалить роль "+role.name+"? Она будет снята со всех пользователей."))return;void run(async()=>{await rolesApi.remove(role.id);await load();});}
onMounted(()=>void load());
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
        <div class="table-wrap"><table><thead><tr><th>Роль</th><th>Права</th><th>Обновлена</th><th>Действия</th></tr></thead><tbody>
          <tr v-for="role in roles" :key="role.id"><td><div class="actions table-title">{{ role.name }}<Lock v-if="builtin(role)" :size="14" class="muted" /></div></td>
            <td><span v-for="permission in role.permissions" :key="permission" class="tag">{{ permission }}</span><span v-if="role.permissions.length===0" class="muted">Нет специальных прав</span></td>
            <td class="muted">{{ date(role.updatedAt) }}</td>
            <td><div v-if="auth.admin&&!builtin(role)" class="actions"><Button variant="ghost" :disabled="busy" @click="edit(role)"><Pencil :size="16" /> Изменить</Button><button class="icon-button" aria-label="Удалить роль" title="Удалить" :disabled="busy" @click="remove(role)"><Trash2 :size="17" /></button></div><span v-else class="muted">—</span></td>
          </tr>
        </tbody></table></div>
      </DataState>
    </section>
    <section class="panel"><header class="panel-heading"><h2>Справочник прав</h2></header><div class="table-wrap"><table><thead><tr><th>Код</th><th>Назначение</th></tr></thead><tbody><tr v-for="permission in permissions" :key="permission.name"><td class="table-title">{{ permission.name }}</td><td class="muted">{{ descriptions[permission.name]||permission.name }}</td></tr></tbody></table></div></section>
  </div>
  <Modal v-model:open="open" :title="editing?'Редактировать роль':'Создать роль'" description="Выберите доступные права. Управление ролями зарезервировано для администраторов." :busy="busy">
    <form class="form" @submit.prevent="save">
      <label class="field"><span>Название роли</span><input v-model="name" required maxlength="64" pattern="[a-z][a-z0-9_.\-]*" placeholder="release_manager" :disabled="busy" /></label>
      <div class="field"><span>Права</span><label v-for="permission in permissions.filter(p=>p.name!=='roles.write')" :key="permission.name" class="flex items-start gap-2"><input v-model="selected" type="checkbox" :value="permission.name" :disabled="busy" /><div>{{ permission.name }}<small class="block">{{ descriptions[permission.name]||permission.name }}</small></div></label></div>
      <p v-if="taskError" class="notice error" role="alert">{{ taskError }}</p>
      <div class="modal-actions"><Button :disabled="busy" @click="open=false">Отмена</Button><Button type="submit" variant="primary" :busy="busy">Сохранить</Button></div>
    </form>
  </Modal>
</template>
