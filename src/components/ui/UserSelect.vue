<script setup lang="ts">
import { nextTick, ref, shallowRef, watch } from "vue";
import { Check, ChevronDown, LoaderCircle, Search, UserRound, X } from "@lucide/vue";
import { ComboboxRoot, ComboboxAnchor, ComboboxInput, ComboboxTrigger, ComboboxContent, ComboboxViewport, ComboboxItem } from "reka-ui";
import { usersApi } from "@/api/users";
import { message } from "@/api/client";
import type { UserOption } from "@/types/api";

withDefaults(defineProps<{ placeholder?: string; disabled?: boolean }>(), { placeholder: "Выберите пользователя", disabled: false });
const model = defineModel<UserOption | null>({ required: true });
const root = ref<HTMLElement | null>(null);
const open = ref(false);
const query = ref("");
const results = shallowRef<UserOption[]>([]);
const loading = ref(false);
const error = ref("");

watch([open, query], ([isOpen, text], _, onCleanup) => {
  if (!isOpen) { loading.value=false; return; }
  const controller = new AbortController();
  const search = text.trim();
  loading.value = true;
  error.value = "";
  results.value = [];
  const timer = setTimeout(async () => {
    try {
      const list = await usersApi.options(search, 0, controller.signal);
      if (!controller.signal.aborted) results.value = list;
    } catch (e) {
      if (!controller.signal.aborted) error.value = message(e);
    } finally {
      if (!controller.signal.aborted) loading.value = false;
    }
  }, search ? 220 : 0);
  onCleanup(() => { clearTimeout(timer); controller.abort(); });
}, { flush: "sync" });

watch(model, value => { if (value) { open.value = false; query.value = ""; } });
function select(value: unknown) {
  if (typeof value !== "number") return;
  const user = results.value.find(item => item.id === value);
  if (!user) return;
  model.value = user;
  open.value = false;
  query.value = "";
  void nextTick(() => root.value?.querySelector<HTMLButtonElement>(".user-select-value")?.focus());
}
async function clear() {
  model.value = null;
  query.value = "";
  await nextTick();
  root.value?.querySelector<HTMLInputElement>("input")?.focus();
  open.value = true;
}
</script>

<template>
  <div ref="root" class="user-select">
    <div v-if="model" class="user-select-anchor" :class="{ 'is-disabled': disabled }">
      <button type="button" class="user-select-value" :disabled="disabled" :aria-label="'Выбран пользователь '+model.login+'. Изменить'" @click="clear">
        <UserRound :size="17" class="muted shrink-0" />
        <span class="user-select-login">{{ model.login }}</span>
        <span class="user-select-id">#{{ model.id }}</span>
        <ChevronDown :size="16" class="muted shrink-0" />
      </button>
      <button type="button" class="user-select-icon" :disabled="disabled" aria-label="Очистить выбор пользователя" @click="clear"><X :size="15" /></button>
    </div>
    <ComboboxRoot v-else v-model:open="open" :disabled="disabled" :ignore-filter="true" :open-on-focus="true" :open-on-click="true" @update:model-value="select">
      <ComboboxAnchor class="user-select-anchor">
        <Search :size="17" class="muted shrink-0" />
        <ComboboxInput v-model="query" class="user-select-input" :placeholder="placeholder" aria-label="Поиск пользователя по логину" autocomplete="off" maxlength="64" />
        <ComboboxTrigger class="user-select-icon" type="button" aria-label="Показать пользователей"><ChevronDown :size="17" /></ComboboxTrigger>
      </ComboboxAnchor>
      <ComboboxContent class="user-select-content" :hide-when-empty="false" position="inline">
        <div v-if="loading" class="user-select-state" role="status"><LoaderCircle :size="16" class="spin" /> Поиск пользователей…</div>
        <div v-else-if="error" class="user-select-state" role="alert">{{ error }}</div>
        <div v-else-if="!results.length" class="user-select-state" role="status">Пользователи не найдены</div>
        <ComboboxViewport v-else class="user-select-options">
          <ComboboxItem v-for="user in results" :key="user.id" :value="user.id" class="user-select-option">
            <UserRound :size="17" class="muted shrink-0" />
            <span class="user-select-login">{{ user.login }}</span>
            <span class="user-select-id">#{{ user.id }}</span>
            <Check :size="16" class="user-select-check" />
          </ComboboxItem>
        </ComboboxViewport>
        <div v-if="!loading&&!error&&results.length===30" class="user-select-hint">Уточните логин, чтобы найти больше пользователей.</div>
      </ComboboxContent>
    </ComboboxRoot>
  </div>
</template>

<style scoped>
.user-select { min-width:0; width:100%; }
.user-select-anchor { display:flex; align-items:center; gap:9px; min-height:40px; padding:0 10px; border:1px solid var(--line); background:var(--canvas); border-radius:7px; color:var(--ink); }
.user-select-anchor:focus-within { border-color:var(--accent); outline:1px solid var(--accent); }
.user-select-anchor.is-disabled { opacity:.55; }
.user-select-anchor :deep(.user-select-input) { flex:1; min-width:0; width:100%; padding:9px 0; min-height:38px; border:0; background:transparent; outline:none; box-shadow:none; }
.user-select-anchor :deep(.user-select-input:focus-visible) { outline:none; }
.user-select-icon { display:grid; place-items:center; flex:none; width:26px; height:28px; color:var(--muted); border:0; background:transparent; border-radius:5px; }
.user-select-icon:hover { background:var(--raised); color:var(--ink); }
.user-select-value { display:flex; flex:1; min-width:0; gap:9px; align-items:center; border:0; padding:8px 0; background:transparent; color:var(--ink); text-align:left; }
.user-select-login { flex:1; min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.user-select-id { font-size:11px; color:var(--muted); flex:none; }
.user-select-content { margin-top:5px; border:1px solid var(--line); border-radius:7px; padding:4px; background:var(--panel); overflow:hidden; }
.user-select-options { max-height:220px; overflow-y:auto; overscroll-behavior:contain; }
.user-select-option { display:flex; align-items:center; gap:9px; min-height:36px; border-radius:5px; padding:7px 9px; cursor:pointer; outline:none; }
.user-select-option[data-highlighted] { background:var(--raised); color:var(--ink); }
.user-select-option[data-state=checked] { color:var(--accent-link); }
.user-select-check { visibility:hidden; color:var(--accent-link); flex:none; }
.user-select-option[data-state=checked] .user-select-check { visibility:visible; }
.user-select-state { display:flex; align-items:center; justify-content:center; gap:7px; min-height:54px; padding:10px; color:var(--muted); font-size:12px; text-align:center; }
.user-select-hint { padding:8px 9px; color:var(--muted); font-size:11px; border-top:1px solid var(--line); }
</style>
