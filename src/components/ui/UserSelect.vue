<script setup lang="ts">
import { onBeforeUnmount, ref, shallowRef, watch } from "vue";
import AutoComplete from "openvue/autocomplete";
import { UserRound } from "@lucide/vue";
import { usersApi } from "@/api/users";
import { message } from "@/api/client";
import type { UserOption } from "@/types/api";

withDefaults(defineProps<{ placeholder?: string; disabled?: boolean }>(), { placeholder: "Выберите пользователя", disabled: false });
const model = defineModel<UserOption | null>({ required: true });
const input = shallowRef<UserOption | string | null>(model.value);
const results = shallowRef<UserOption[]>([]);
const loading = ref(false);
const error = ref("");
let controller: AbortController | undefined;
watch(model, value => {
  if (value) input.value = value;
  else if (typeof input.value !== "string") input.value = null;
});
function update(value: UserOption | string | null | undefined) {
  input.value = value ?? null;
  if (typeof value !== "object" || !value) {
    controller?.abort();
    loading.value = false;
    results.value = [];
    model.value = null;
  } else {
    controller?.abort();
    loading.value = false;
    if (!results.value.some(item=>item.id===value.id)) results.value = [value];
    model.value = value;
  }
}
async function search(event: {query: string}) {
  controller?.abort();
  const request = new AbortController();
  controller = request;
  loading.value = true; error.value = ""; results.value = [];
  try {
    const list = await usersApi.options(event.query.trim().slice(0,64),0,request.signal);
    if (!request.signal.aborted) results.value = list;
  } catch (e) {
    if (!request.signal.aborted) error.value = message(e);
  } finally {
    if (!request.signal.aborted) loading.value = false;
  }
}
onBeforeUnmount(()=>controller?.abort());
</script>
<template>
  <div class="min-w-0 w-full">
    <AutoComplete :model-value="input" @update:model-value="update" :suggestions="results" @complete="search"
      option-label="login" data-key="id" :delay="220" :min-length="1" dropdown dropdown-mode="blank" force-selection show-clear
      :loading="loading" :disabled="disabled" :placeholder="placeholder" aria-label="Поиск пользователя по логину"
      :pt="{pcInputText:{root:{maxlength:64,autocomplete:'off'}}}" :empty-search-message="error || 'Пользователи не найдены'" fluid>
      <template #option="{option}"><div class="flex items-center gap-2 w-full min-w-0"><UserRound :size="16" class="muted shrink-0" /><span class="truncate flex-1">{{ option.login }}</span><span class="muted text-xs">#{{ option.id }}</span></div></template>
    </AutoComplete>
    <p v-if="error" class="text-xs mt-1" role="alert" style="color:var(--danger)">{{ error }}</p>
    <p v-else-if="results.length===30" class="muted text-xs mt-1">Уточните логин, чтобы найти больше пользователей.</p>
  </div>
</template>
