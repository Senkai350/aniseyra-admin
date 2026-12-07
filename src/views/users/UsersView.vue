<script setup lang="ts">
import { computed, onMounted, reactive, ref, shallowRef } from "vue";
import { Plus, RefreshCw, Shield, Trash2, KeyRound } from "@lucide/vue";
import { useAuth } from "@/stores/auth";
import { usersApi, rolesApi } from "@/api/users";
import { usePage } from "@/composables/usePage";
import { useTask } from "@/composables/useTask";
import { date } from "@/utils/format";
import type { User, Role } from "@/types/api";
import PageHeader from "@/components/ui/PageHeader.vue";
import Button from "@/components/ui/Button.vue";
import DataState from "@/components/ui/DataState.vue";
import Pagination from "@/components/ui/Pagination.vue";
import Modal from "@/components/ui/Modal.vue";

const auth=useAuth();
const {items,offset,loading,error,limit,load}=usePage(usersApi.list);
const {busy,error:taskError,run}=useTask();
const search=ref("");
const filtered=computed(()=>items.value.filter(u=>u.login.toLowerCase().includes(search.value.trim().toLowerCase())||String(u.id)===search.value.trim()));
const createOpen=ref(false),rolesOpen=ref(false);
const form=reactive({login:"",password:""});
const selected=shallowRef<User|null>(null);
const roles=shallowRef<Role[]>([]);
const roleIds=ref<number[]>([]);
function openCreate(){taskError.value="";form.login="";form.password="";createOpen.value=true;}
function create(){void run(async()=>{
  const length=new TextEncoder().encode(form.password).length;
  if(length<12||length>72)throw new Error("Пароль должен содержать 12–72 байта UTF-8.");
  await usersApi.create({login:form.login.trim(),password:form.password});
  form.password="";createOpen.value=false;await load(0);
});}
function editRoles(user:User){void run(async()=>{
  selected.value=user;roles.value=await rolesApi.list();roleIds.value=roles.value.filter(role=>user.roles.includes(role.name)).map(role=>role.id);rolesOpen.value=true;
});}
function saveRoles(){const user=selected.value;if(!user)return;void run(async()=>{
  if(roleIds.value.length===0)throw new Error("Назначьте хотя бы одну роль.");
  await usersApi.assignRoles(user.id,roleIds.value);rolesOpen.value=false;await load();
});}
function remove(user:User){if(!window.confirm("Удалить аккаунт "+user.login+"? Все его сессии и лицензии будут отключены."))return;
  void run(async()=>{await usersApi.remove(user.id);await load();});
}
onMounted(()=>void load());
</script>
<template>
  <PageHeader title="Пользователи" description="Аккаунты AniSeyra, роли и доступ к лицензиям.">
    <Button :disabled="loading" @click="load()"><RefreshCw :size="16" /> Обновить</Button>
    <Button v-if="auth.can('users.write')" variant="primary" @click="openCreate"><Plus :size="17" /> Добавить</Button>
  </PageHeader>
  <p v-if="taskError&&!createOpen&&!rolesOpen" class="notice error mb-4" role="alert">{{ taskError }}</p>
  <section class="panel">
    <header class="panel-heading"><input v-model="search" placeholder="Логин или ID" aria-label="Поиск пользователей на странице" style="width:260px" /><span class="muted text-xs">Регистрация без электронной почты</span></header>
    <DataState :loading="loading" :error="error" :empty="filtered.length===0" empty-text="Пользователи не найдены" @retry="load()">
      <div class="table-wrap"><table><thead><tr><th>ID</th><th>Логин</th><th>Роли</th><th>Создан</th><th>Обновлён</th><th>Действия</th></tr></thead><tbody>
        <tr v-for="user in filtered" :key="user.id">
          <td class="muted">#{{ user.id }}</td><td class="table-title">{{ user.login }} <span v-if="user.id===auth.user?.id" class="tag">Вы</span></td>
          <td><span v-for="role in user.roles" :key="role" class="tag">{{ role }}</span></td>
          <td class="muted">{{ date(user.createdAt) }}</td><td class="muted">{{ date(user.updatedAt) }}</td>
          <td><div class="actions">
            <Button v-if="auth.admin" variant="ghost" :disabled="busy||user.id===auth.user?.id" @click="editRoles(user)"><Shield :size="16" /> Роли</Button>
            <RouterLink v-if="auth.can('licenses.manage')" class="button button-ghost" :to="{name:'licenses',query:{userId:String(user.id)}}"><KeyRound :size="16" /> Лицензии</RouterLink>
            <button v-if="auth.can('users.write')" class="icon-button" :disabled="busy||user.id===auth.user?.id||user.roles.includes('admin')" title="Удалить" aria-label="Удалить пользователя" @click="remove(user)"><Trash2 :size="17" /></button>
          </div></td>
        </tr>
      </tbody></table></div>
    </DataState>
    <Pagination :offset="offset" :limit="limit" :count="items.length" :loading="loading" @change="load" />
  </section>
  <Modal v-model:open="createOpen" title="Добавить пользователя" description="Новый аккаунт получит обычную роль user." :busy="busy">
    <form class="form" @submit.prevent="create">
      <label class="field"><span>Логин</span><input v-model="form.login" required minlength="3" maxlength="64" pattern="[a-zA-Z0-9_.\-]+" autocomplete="off" :disabled="busy" /></label>
      <label class="field"><span>Пароль</span><input v-model="form.password" type="password" minlength="12" maxlength="72" required autocomplete="new-password" :disabled="busy" /><small>12–72 байта UTF-8. Пароль никогда не возвращается из API.</small></label>
      <p v-if="taskError" class="notice error" role="alert">{{ taskError }}</p>
      <div class="modal-actions"><Button :disabled="busy" @click="createOpen=false">Отмена</Button><Button type="submit" variant="primary" :busy="busy">Создать</Button></div>
    </form>
  </Modal>
  <Modal v-model:open="rolesOpen" title="Назначить роли" :description="'Аккаунт '+(selected?.login||'')" :busy="busy">
    <form class="form" @submit.prevent="saveRoles">
      <div class="check-list"><label v-for="role in roles" :key="role.id"><input v-model="roleIds" type="checkbox" :value="role.id" :disabled="busy" /> {{ role.name }}</label></div>
      <p class="notice">Права пользователя будут пересчитаны на сервере при следующем запросе.</p>
      <p v-if="taskError" class="notice error" role="alert">{{ taskError }}</p>
      <div class="modal-actions"><Button :disabled="busy" @click="rolesOpen=false">Отмена</Button><Button type="submit" variant="primary" :busy="busy" :disabled="roleIds.length===0">Сохранить</Button></div>
    </form>
  </Modal>
</template>
