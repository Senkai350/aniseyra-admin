<script setup lang="ts">
import InputText from "openvue/inputtext";
import { reactive } from "vue";
import { useRouter } from "vue-router";
import { useAuth } from "@/stores/auth";
import { useTask } from "@/composables/useTask";
import Button from "@/components/ui/Button.vue";

const auth = useAuth();
const router = useRouter();
const form = reactive({ login: "", password: "" });
const { busy, error, run } = useTask();
function submit() {
  void run(async () => {
    await auth.login({ login: form.login.trim(), password: form.password });
    form.password = "";
    await router.replace("/");
  });
}
</script>
<template>
  <div class="login-page">
    <section class="login-card">
      <div class="brand"><span class="brand-mark">A</span><span>AniSeyra<small>Администрирование</small></span></div>
      <h1>Вход в систему</h1>
      <p class="muted">Управление приложением, аккаунтами и лицензиями.</p>
      <form class="form" @submit.prevent="submit">
        <label class="field"><span>Логин</span><InputText v-model="form.login" name="username" autocomplete="username" required minlength="3" maxlength="64" :disabled="busy"  /></label>
        <label class="field"><span>Пароль</span><InputText v-model="form.password" type="password" name="password" autocomplete="current-password" required :disabled="busy"  /></label>
        <p v-if="error" class="notice error" role="alert">{{ error }}</p>
        <Button type="submit" variant="primary" :busy="busy">Войти</Button>
      </form>
    </section>
  </div>
</template>
