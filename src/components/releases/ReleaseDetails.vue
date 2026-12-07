<script setup lang="ts">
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
const fileInput = ref<HTMLInputElement|null>(null);
const platforms: Platform[] = ["windows","android","linux","macos"];
const kinds: Record<Platform,Kind[]> = { windows:["exe","msi","zip"], android:["apk","aab"], linux:["appimage","deb","tar.gz","zip"], macos:["dmg","zip","tar.gz"] };
const form = reactive<BuildInput>({ platform:"android", architecture:"arm64", kind:"apk", fileName:"", signature:"" });
const availableKinds = computed(() => kinds[form.platform]);
watch(() => form.platform, () => { form.kind = availableKinds.value[0]!; form.architecture = form.platform === "android" ? "arm64" : "x64"; });
watch(open, value => { if(value){error.value="";uploadOpen.value=false;resetFile();} });
function resetFile() {
  file.value=null; form.fileName=""; form.signature="";
  if(fileInput.value) fileInput.value.value="";
}
function choose(event: Event) {
  file.value=(event.target as HTMLInputElement).files?.[0] || null;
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
function removeBuild(build: Build) {
  const release=props.release;
  if(!release || !window.confirm("Удалить сборку "+build.fileName+"?"))return;
  void run(async()=>{await releasesApi.removeBuild(build.id);emit("changed",await releasesApi.get(release.id));});
}
function publish() {
  const release=props.release;
  if(!release||!window.confirm("Опубликовать версию "+release.version+"? После этого файлы и метаданные станут неизменяемыми."))return;
  void run(async()=>{emit("changed",await releasesApi.publish(release.id));uploadOpen.value=false;});
}
function remove() {
  const release=props.release;
  if(!release||!window.confirm("Удалить черновик "+release.version+"?"))return;
  void run(async()=>{await releasesApi.remove(release.id);open.value=false;emit("removed");});
}
function fetchBuild(build:Build) { void run(async()=>{await download(build.downloadUrl,build.fileName);}); }
function edit() { if(props.release){open.value=false;emit("edit",props.release);} }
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
              <label class="field"><span>Платформа</span><select v-model="form.platform" :disabled="busy"><option v-for="p in platforms" :key="p">{{ p }}</option></select></label>
              <label class="field"><span>Архитектура</span><select v-model="form.architecture" :disabled="busy"><option>x64</option><option>arm64</option><option>x86</option><option>arm</option></select></label>
              <label class="field"><span>Формат</span><select v-model="form.kind" :disabled="busy"><option v-for="kind in availableKinds" :key="kind">{{ kind }}</option></select></label>
            </div>
            <label class="field"><span>Файл сборки</span><input ref="fileInput" type="file" required :disabled="busy" :accept="'.'+form.kind" @change="choose" /><small>До 256 МиБ. Загружайте уже подписанные сборки.</small></label>
            <label class="field"><span>Имя файла</span><input v-model="form.fileName" required pattern="[A-Za-z0-9._-]+" maxlength="255" :disabled="busy" /></label>
            <label class="field"><span>Подпись Tauri Updater (если есть)</span><input v-model="form.signature" maxlength="8192" :disabled="busy" placeholder="Содержимое .sig" /></label>
            <div class="modal-actions"><Button :disabled="busy" @click="uploadOpen=false;resetFile()">Отмена</Button><Button variant="primary" type="submit" :busy="busy"><Upload :size="16" /> Загрузить</Button></div>
          </form>
        </div>
        <div v-if="!release.builds.length" class="state">Добавьте хотя бы одну сборку перед публикацией.</div>
        <div v-else class="table-wrap">
          <table><thead><tr><th>Файл</th><th>Платформа</th><th>Размер</th><th>Действия</th></tr></thead><tbody>
            <tr v-for="build in release.builds" :key="build.id">
              <td><div class="table-title">{{ build.fileName }}</div><div class="hash" :title="build.sha256">{{ build.sha256.slice(0,20) }}…</div></td>
              <td>{{ build.platform }} <span class="tag">{{ build.architecture }}</span></td>
              <td>{{ bytes(build.size) }}</td>
              <td><div class="actions"><button class="icon-button" :disabled="busy" title="Скачать" aria-label="Скачать" @click="fetchBuild(build)"><Download :size="17" /></button><button v-if="release.status==='draft'" class="icon-button" :disabled="busy" title="Удалить сборку" aria-label="Удалить сборку" @click="removeBuild(build)"><Trash2 :size="17" /></button></div></td>
            </tr>
          </tbody></table>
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
