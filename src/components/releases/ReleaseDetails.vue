<script setup lang="ts">
import DataTable from "openvue/datatable";
import Column from "openvue/column";
import InputText from "openvue/inputtext";
import Select from "openvue/select";
import FileUpload from "openvue/fileupload";
import { useConfirmAction } from "@/composables/useConfirm";
import IconButton from "openvue/button";
import { computed, reactive, ref, shallowRef, watch } from "vue";
import { Download, Pencil, Plus, Trash2, Upload, Check } from "@lucide/vue";
import Modal from "@/components/ui/Modal.vue";
import Button from "@/components/ui/Button.vue";
import { releasesApi } from "@/api/releases";
import { download } from "@/api/client";
import { useTask } from "@/composables/useTask";
import { bytes, date } from "@/utils/format";
import type { Release, Build, BuildInput, Platform, Kind } from "@/types/api";

const props = defineProps<{ release: Release | null }>();
const open = defineModel<boolean>("open", { required:true });
const emit = defineEmits<{ changed:[Release]; edit:[Release]; removed:[] }>();
const { busy, error, run } = useTask();
const uploadOpen = ref(false);
const file = shallowRef<File|null>(null);
const filePickerKey = ref(0);
const platforms: Platform[] = ["windows","android","linux","macos"];
const kinds: Record<Platform,Kind[]> = { windows:["exe","msi","zip"], android:["apk","aab"], linux:["appimage","deb","tar.gz","zip"], macos:["dmg","zip","tar.gz"] };
const form = reactive<BuildInput>({ platform:"android", architecture:"arm64", kind:"apk", fileName:"", signature:"" });
const availableKinds = computed(() => kinds[form.platform]);
watch(() => form.platform, () => { form.kind = availableKinds.value[0]!; form.architecture = form.platform === "android" ? "arm64" : "x64"; });
watch(open, value => { if(value){error.value="";uploadOpen.value=false;resetFile();} });
function resetFile() {
  file.value=null; form.fileName=""; form.signature="";
  filePickerKey.value++;
}
function choose(event: {files: File[] | File}) {
  file.value=(Array.isArray(event.files)?event.files[0]:event.files) || null;
  form.fileName=file.value?.name.replace(/[^A-Za-z0-9._-]/g,"_") || "";
}
function upload() {
  const release=props.release, current=file.value;
  if(!release || !current) return;
  void run(async()=>{
    if(current.size===0 || current.size>256*1024*1024) throw new Error("Размер файла должен быть от 1 байта до 256 МиБ.");
    await releasesApi.upload(release.id,current,{...form});
    resetFile();uploadOpen.value=false;emit("changed",await releasesApi.get(release.id));
  });
}
async function removeBuild(build: Build) {
  const release=props.release;
  if(!release || !await confirmAction("Удалить сборку "+build.fileName+"?"))return;
  void run(async()=>{await releasesApi.removeBuild(build.id);emit("changed",await releasesApi.get(release.id));});
}
async function publish() {
  const release=props.release;
  if(!release||!await confirmAction("Опубликовать версию "+release.version+"? После этого файлы и метаданные станут неизменяемыми."))return;
  void run(async()=>{emit("changed",await releasesApi.publish(release.id));uploadOpen.value=false;});
}
async function remove() {
  const release=props.release;
  if(!release||!await confirmAction("Удалить черновик "+release.version+"?"))return;
  void run(async()=>{await releasesApi.remove(release.id);open.value=false;emit("removed");});
}
function fetchBuild(build:Build) { void run(async()=>{await download(build.downloadUrl,build.fileName);}); }
function edit() { if(props.release){open.value=false;emit("edit",props.release);} }
const confirmAction = useConfirmAction();
</script>
<template>
  <Modal v-model:open="open" :title="release ? 'Релиз '+release.version : 'Релиз'" description="Метаданные и файлы для поддерживаемых платформ." :busy="busy" wide>
    <div v-if="release" class="section-stack">
      <div class="actions">
        <span class="status" :class="{good:release.status==='published'}">{{ release.status==='published'?'Опубликован':'Черновик' }}</span>
        <span v-if="release.publishedAt" class="muted">{{ date(release.publishedAt) }}</span>
      </div>
      <dl class="detail-grid">
        <div><dt>Автор</dt><dd>{{ release.author }}</dd></div>
        <div><dt>ID</dt><dd>#{{ release.id }}</dd></div>
        <div><dt>Создан</dt><dd>{{ date(release.createdAt) }}</dd></div>
        <div><dt>Обновлён</dt><dd>{{ date(release.updatedAt) }}</dd></div>
      </dl>
      <section><h3 class="mb-2">Описание</h3><p class="prewrap muted">{{ release.description || "—" }}</p></section>
      <section><h3 class="mb-2">Патчноуты</h3><p class="prewrap muted">{{ release.patchNotes || "—" }}</p></section>
      <section class="panel">
        <header class="panel-heading"><h3>Сборки <span class="muted">({{ release.builds.length }})</span></h3><Button v-if="release.status==='draft'" :disabled="busy" @click="uploadOpen=!uploadOpen"><Plus :size="16" /> Добавить файл</Button></header>
        <div v-if="uploadOpen && release.status==='draft'" class="panel-content border-b border-[var(--line)]">
          <form class="form" @submit.prevent="upload">
            <div class="field-row three">
              <label class="field"><span>Платформа</span><Select v-model="form.platform" :options="platforms" :disabled="busy" fluid /></label>
              <label class="field"><span>Архитектура</span><Select v-model="form.architecture" :options="['x64','arm64','x86','arm']" :disabled="busy" fluid /></label>
              <label class="field"><span>Формат</span><Select v-model="form.kind" :options="availableKinds" :disabled="busy" fluid /></label>
            </div>
            <label class="field"><span>Файл сборки</span><div class="flex items-center flex-wrap gap-2"><FileUpload :key="filePickerKey" mode="basic" custom-upload :auto="false" :max-file-size="268435456" :disabled="busy" :accept="'.'+form.kind" choose-label="Выбрать файл" :choose-button-props="{type:'button',severity:'secondary'}" @select="choose" /><Button v-if="file" variant="ghost" :disabled="busy" @click="resetFile">Очистить</Button></div><small>До 256 МиБ. Загружайте уже подписанные сборки.</small></label>
            <label class="field"><span>Имя файла</span><InputText v-model="form.fileName" required pattern="[A-Za-z0-9._-]+" maxlength="255" :disabled="busy"  /></label>
            <label class="field"><span>Подпись обновления Ed25519</span><InputText v-model="form.signature" maxlength="8192" :disabled="busy" placeholder="128 HEX-символов из sign-update.py" /><small>Для автообновления Windows (EXE) и Android (APK) используйте scripts/sign-update.py из AniMex. Неподписанные файлы доступны для ручного скачивания, но клиент не установит их автоматически.</small></label>
            <div class="modal-actions"><Button :disabled="busy" @click="uploadOpen=false;resetFile()">Отмена</Button><Button variant="primary" type="submit" :busy="busy" :disabled="!file"><Upload :size="16" /> Загрузить</Button></div>
          </form>
        </div>
        <div v-if="!release.builds.length" class="state">Добавьте хотя бы одну сборку перед публикацией.</div>
        <div v-else class="table-wrap">
          <DataTable :value="release.builds" data-key="id" size="small" row-hover class="admin-table">
  <Column header="Файл"><template #body="{ data: build }"><div class="table-title">{{ build.fileName }}</div><div class="hash" :title="build.sha256">{{ build.sha256.slice(0,20) }}…</div></template></Column>
  <Column header="Платформа"><template #body="{ data: build }">{{ build.platform }} <span class="tag">{{ build.architecture }}</span></template></Column>
  <Column header="Размер"><template #body="{ data: build }">{{ bytes(build.size) }}</template></Column>
  <Column header="Действия"><template #body="{ data: build }"><div class="actions"><IconButton  :disabled="busy" title="Скачать" aria-label="Скачать" @click="fetchBuild(build)" type="button" severity="secondary" variant="text" size="small"><Download :size="17" /></IconButton><IconButton v-if="release?.status==='draft'"  :disabled="busy" title="Удалить сборку" aria-label="Удалить сборку" @click="removeBuild(build)" type="button" severity="secondary" variant="text" size="small"><Trash2 :size="17" /></IconButton></div></template></Column>
</DataTable>
        </div>
      </section>
      <p v-if="error" class="notice error" role="alert">{{ error }}</p>
      <div v-if="release.status==='draft'" class="modal-actions">
        <Button variant="danger" :disabled="busy || release.builds.length>0" @click="remove"><Trash2 :size="16" /> Удалить</Button>
        <Button :disabled="busy" @click="edit"><Pencil :size="16" /> Редактировать</Button>
        <Button variant="primary" :busy="busy" :disabled="release.builds.length===0" @click="publish"><Check :size="16" /> Опубликовать</Button>
      </div>
    </div>
  </Modal>
</template>
