<script setup lang="ts">
import InputText from "openvue/inputtext";
import Textarea from "openvue/textarea";
import { reactive, watch } from "vue";
import Modal from "@/components/ui/Modal.vue";
import Button from "@/components/ui/Button.vue";
import { releasesApi } from "@/api/releases";
import { useTask } from "@/composables/useTask";
import type { Release, ReleaseInput } from "@/types/api";

const props = defineProps<{ release: Release | null }>();
const open = defineModel<boolean>("open", { required: true });
const emit = defineEmits<{ saved: [Release] }>();
const form = reactive<ReleaseInput>({ version:"", description:"", patchNotes:"" });
const { busy, error, run } = useTask();
watch(open, (value) => {
  if (!value) return;
  error.value = "";
  Object.assign(form, props.release ? {
    version:props.release.version, description:props.release.description, patchNotes:props.release.patchNotes,
  } : { version:"", description:"", patchNotes:"" });
});
function save() {
  void run(async () => {
    const data = { ...form, version:form.version.trim() };
    const release = props.release ? await releasesApi.update(props.release.id,data) : await releasesApi.create(data);
    open.value = false; emit("saved",release);
  });
}
</script>
<template>
  <Modal v-model:open="open" :title="release?'Редактировать черновик':'Новый релиз'" description="Сначала сохраните метаданные, затем добавьте файлы сборок." :busy="busy">
    <form class="form" @submit.prevent="save">
      <label class="field"><span>Версия</span><InputText v-model="form.version" placeholder="1.2.3" required maxlength="64" :disabled="busy"  /><small>Формат SemVer, например 1.2.3 или 1.2.3-beta.1.</small></label>
      <label class="field"><span>Описание</span><Textarea v-model="form.description" maxlength="10000" :disabled="busy" placeholder="Краткое описание версии" /></label>
      <label class="field"><span>Патчноуты</span><Textarea v-model="form.patchNotes" rows="8" maxlength="50000" :disabled="busy" placeholder="Что нового, исправления и изменения" /></label>
      <p v-if="error" class="notice error" role="alert">{{ error }}</p>
      <div class="modal-actions"><Button :disabled="busy" @click="open=false">Отмена</Button><Button type="submit" variant="primary" :busy="busy">Сохранить</Button></div>
    </form>
  </Modal>
</template>
