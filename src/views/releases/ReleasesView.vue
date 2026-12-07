<script setup lang="ts">
import DataTable from "openvue/datatable";
import Column from "openvue/column";
import InputText from "openvue/inputtext";
import Select from "openvue/select";
import { computed, onMounted, ref, shallowRef } from "vue";
import { Plus, RefreshCw, ChevronRight } from "@lucide/vue";
import { releasesApi } from "@/api/releases";
import { usePage } from "@/composables/usePage";
import { useTask } from "@/composables/useTask";
import { date } from "@/utils/format";
import type { Release } from "@/types/api";
import PageHeader from "@/components/ui/PageHeader.vue";
import Button from "@/components/ui/Button.vue";
import DataState from "@/components/ui/DataState.vue";
import Pagination from "@/components/ui/Pagination.vue";
import ReleaseEditor from "@/components/releases/ReleaseEditor.vue";
import ReleaseDetails from "@/components/releases/ReleaseDetails.vue";

const {items,offset,loading,error,limit,load}=usePage(releasesApi.list);
const {busy,error:taskError,run}=useTask();
const search=ref("");
const status=ref<"all"|"draft"|"published">("all");
const filtered=computed(()=>items.value.filter(r=>(status.value==="all"||r.status===status.value)&&[r.version,r.description,r.author].join(" ").toLowerCase().includes(search.value.trim().toLowerCase())));
const editorOpen=ref(false), detailOpen=ref(false);
const editing=shallowRef<Release|null>(null), selected=shallowRef<Release|null>(null);
function create() { editing.value=null;editorOpen.value=true; }
function edit(release:Release){editing.value=release;editorOpen.value=true;}
function show(id:number){void run(async()=>{selected.value=await releasesApi.get(id);detailOpen.value=true;});}
function saved(release:Release){selected.value=release;detailOpen.value=true;void load(0);}
function changed(release:Release){selected.value=release;void load();}
onMounted(()=>void load());
</script>
<template>
  <PageHeader title="Релизы" description="Сборки AniSeyra для разных платформ, патчноуты и публикация.">
    <Button :disabled="loading" @click="load()"><RefreshCw :size="16" /> Обновить</Button>
    <Button variant="primary" @click="create"><Plus :size="17" /> Новый релиз</Button>
  </PageHeader>
  <p v-if="taskError" class="notice error mb-4" role="alert">{{ taskError }}</p>
  <section class="panel">
    <header class="panel-heading"><div class="actions"><InputText v-model="search" aria-label="Поиск на странице" placeholder="Версия, описание, автор" style="width:240px"  /><Select v-model="status" :options="[{label:'Все статусы',value:'all'},{label:'Черновики',value:'draft'},{label:'Опубликованные',value:'published'}]" option-label="label" option-value="value" aria-label="Статус" style="width:190px" /></div><span class="muted text-xs">Поиск на текущей странице</span></header>
    <DataState :loading="loading" :error="error" :empty="filtered.length===0" empty-text="Релизы не найдены" @retry="load()">
      <div class="table-wrap"><DataTable :value="filtered" data-key="id" size="small" row-hover class="admin-table">
  <Column header="Версия"><template #body="{ data: release }"><div class="table-title">{{ release.version }}</div><div class="cell-sub">{{ release.description || "Без описания" }}</div></template></Column>
  <Column header="Статус"><template #body="{ data: release }"><span class="status" :class="{good:release.status==='published'}">{{ release.status==='published'?'Опубликован':'Черновик' }}</span></template></Column>
  <Column header="Сборки"><template #body="{ data: release }"><span v-for="p in [...new Set<string>(release.builds.map((b: { platform: string })=>b.platform))]" :key="p" class="tag">{{ p }}</span><span v-if="!release.builds.length" class="muted">—</span></template></Column>
  <Column header="Автор"><template #body="{ data: release }">{{ release.author }}</template></Column>
  <Column header="Обновлён" body-class="muted"><template #body="{ data: release }">{{ date(release.updatedAt) }}</template></Column>
  <Column header="" style="width:1%;white-space:nowrap"><template #body="{ data: release }"><Button variant="ghost" :disabled="busy" @click="show(release.id)">Открыть <ChevronRight :size="16" /></Button></template></Column>
</DataTable></div>
    </DataState>
    <Pagination :offset="offset" :limit="limit" :count="items.length" :loading="loading" @change="load" />
  </section>
  <ReleaseEditor v-model:open="editorOpen" :release="editing" @saved="saved" />
  <ReleaseDetails v-model:open="detailOpen" :release="selected" @changed="changed" @edit="edit" @removed="load()" />
</template>
