import { createApp } from "vue";
import { createPinia } from "pinia";
import App from "./App.vue";
import OpenVue from "openvue/config";
import ConfirmationService from "openvue/confirmationservice";
import AniSeyra from "./theme/aniseyra";
import router from "./router";
import "./style.css";

const app = createApp(App);
app.use(OpenVue, {
  theme: { preset: AniSeyra, options: { darkModeSelector: ".app-dark", cssLayer: false } },
  locale: {
    accept: "Подтвердить", reject: "Отмена", choose: "Выбрать", upload: "Загрузить", cancel: "Отмена",
    emptyMessage: "Нет записей", emptySearchMessage: "Ничего не найдено",
    searchMessage: "Найдено: {0}", selectionMessage: "Выбрано: {0}", emptySelectionMessage: "Ничего не выбрано",
  },
});
app.use(ConfirmationService);
app.use(createPinia());
app.use(router);
app.mount("#app");
