# AniSeyra Admin

Административная панель AniSeyra. Vue 3, TypeScript, Vite, Pinia, Vue Router,
Tailwind CSS 4, OpenVue 1.2 (MIT) и Lucide. Тёмная палитра AniSeyra реализована через дизайн-токены Aura.

## Разделы

- Обзор — доступные модули и проверка API.
- Релизы — создание/редактирование черновиков, патчноуты, описание, загрузка
  нескольких платформенных сборок, скачивание, публикация.
- Пользователи — создание, удаление, назначение ролей, переход к лицензиям.
- Роли и права — список, создание и изменение пользовательских ролей.
- Лицензии — выдача напрямую аккаунту, тарифы, сроки, лимиты устройств,
  приостановка, восстановление, отзыв и история действий.

Интерфейс учитывает права пользователя; безопасность обеспечивается только
сервером. Сессия хранится в sessionStorage, а не localStorage, и очищается
при выходе/ответе 401. Не храните ключи подписи или CI в браузере.

## Разработка

Запустить aniseyra-backend и PostgreSQL по инструкции в его README.
Использовать Node.js 24.

    npm install
    npm run dev

Открыть http://127.0.0.1:1421. Вход — логин и пароль администратора backend.
Vite проксирует /api на http://127.0.0.1:8080; при необходимости задайте
BACKEND_PROXY_URL в .env.local.

    npm run build

## Структура

- src/api — типизированный API-клиент, сервисы по доменам
- src/components/ui — общие адаптеры OpenVue, поиск пользователей и серверная пагинация
- src/components/releases — формы и детали релиза
- src/composables — асинхронные операции, загрузка страниц
- src/layouts — навигация и оболочка
- src/router, src/stores — маршрутизация и Pinia
- src/types — контракты с API
- src/utils — форматирование
- src/views — экраны по функциональным областям

## Развёртывание

Соберите Docker-образ: docker build -t aniseyra-admin .
Запустите контейнер в сети с backend, задав BACKEND_URL равным внутреннему
HTTP origin бэкенда (без /api и без завершающего слеша). Например, при
развёртывании в сети backend compose это http://backend:8080.
Публикуйте UI только через HTTPS reverse proxy. Nginx проксирует /api/
на тот же origin для исключения CORS. Ограничьте доступ к админке по
сети, если это возможно. Максимальная сборка — 256 МиБ.
Скомпилированный dist также можно разместить на существующем веб-сервере
с тем же проксированием API.

## Примечания

Лицензии выдаются непосредственно аккаунтам через встроенный backend.
Вкладка «Тарифы» позволяет настроить условия, вкладка «Лицензии» — управлять
конкретными лицензиями, устройствами и историей. Ключи лицензий не нужны. Публикация
релиза необратимо фиксирует его файлы и метаданные.

## OpenVue migration

OpenVue 1.2.0 and @openvue/themes 1.2.0 are pinned in package.json. Run npm install once after updating from Reka UI to refresh package-lock.json. Until the refreshed lock is committed, CI and Docker resolve the new dependencies before npm ci. API calls, role checks and server pagination remain unchanged.
