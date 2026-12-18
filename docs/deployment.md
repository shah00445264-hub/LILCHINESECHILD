# Деплой Vet на Vercel

## Подключение GitHub

В Vercel выберите **Add New → Project**, импортируйте `shah00445264-hub/LILCHINESECHILD` и оставьте Framework Preset **Next.js**. Production Branch — `main`. Vercel создаёт preview для веток и pull request, production — для коммитов в production-ветку.

## Переменные окружения

В **Project → Settings → Environment Variables** добавьте для **Production** и **Preview**:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`

В GitHub **Settings → Secrets and variables → Actions** добавьте эти же два значения и шесть переменных учебных аккаунтов `E2E_*`, перечисленных в `docs/acceptance.md`. В приложении используется только publishable key. Секретный service-role key добавлять в браузерные переменные нельзя.

После добавления или изменения переменных пересоберите deployment, чтобы он получил новые значения. Перед демонстрацией проверьте вход владельца, выбор симптомов и создание записи по публичному адресу.

## Мониторинг

Маршрут `/api/health` проверяет Supabase Auth. Если сервис недоступен или переменные окружения не заданы, код пишет структурированное событие `vet.health_check_failed` через `console.error` и возвращает HTTP 503. В событие не включаются адреса аккаунтов, ключи или данные питомцев.

Откройте `/api/health` у deployment. Для ошибки в Vercel откройте проект → **Logs**, выберите уровень **Error**, найдите `vet.health_check_failed` и сохраните скриншот события. Чтобы безопасно получить учебное событие, во временной Preview-среде укажите неверный URL Supabase, откройте маршрут, сохраните событие, затем восстановите URL и пересоберите Preview. Production переменные не меняйте для демонстрации.

Проверка выполнена 18 декабря 2026 года. Во временный deployment `dpl_Hb7eBViaFx5p25kKNyLf5wMh3bMo` был передан неправильный URL только через параметры его сборки и запуска; настройки проекта и Production не менялись. Запрос `GET /api/health` вернул `503`, в Vercel Runtime Logs появилась запись уровня Error с событием `vet.health_check_failed`, причиной `network_error` и временем `2026-12-18 00:10:01 UTC`. [Открыть deployment](https://vercel.com/llchinesechild/vet/Hb7eBViaFx5p25kKNyLf5wMh3bMo) · [Runtime Logs проекта](https://vercel.com/llchinesechild/vet/logs). Фильтр: environment `preview`, deployment `dpl_Hb7eBViaFx5p25kKNyLf5wMh3bMo`, level `error`.

## Учебный откат и восстановление автоматических деплоев

1. В **Project → Deployments** выберите текущий production deployment и откройте меню действий.
2. Выберите **Instant Rollback** и подтвердите откат на предыдущую production-версию.
3. Проверьте публичный адрес, сохраните скриншот и внесите решение в `DECISIONS.md`.
4. Нажмите **Undo Rollback** на карточке production deployment и подтвердите возвращение к новой версии.
5. Проверьте, что новая версия снова обслуживает публичный адрес и автоматическое назначение production deployment восстановилось.

На Hobby rollback доступен к предыдущему production deployment. После instant rollback Vercel приостанавливает автоматическое назначение production-домена; для восстановления нужно выполнить **Undo Rollback** или продвинуть deployment заново.

Учебный откат выполнен 18 декабря 2026 года. Перед проверкой создан идентичный production deployment `dpl_3eTmKcXz1YhzFPhtY5P8CSdie4Ak`, затем Production временно возвращён на предыдущий `dpl_6nTtDfEKe8ZykcexzsKs33gitiwB`. После проверки актуальный deployment восстановлен командой Promote; production alias `vet-mauve.vercel.app` снова указывает на `dpl_3eTmKcXz1YhzFPhtY5P8CSdie4Ak`. Health endpoint Production после восстановления вернул `200` и `ok: true`. [Deployment после восстановления](https://vercel.com/llchinesechild/vet/3eTmKcXz1YhzFPhtY5P8CSdie4Ak) · [История deployments](https://vercel.com/llchinesechild/vet/deployments).

Справка: [подключение Git-репозитория](https://vercel.com/docs/git), [instant rollback](https://vercel.com/docs/instant-rollback).
