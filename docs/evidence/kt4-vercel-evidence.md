# КТ4 — проверка Vercel

Проверки выполнены 18 декабря 2026 года.

## Production rollback и восстановление

- Предыдущий Production: `dpl_6nTtDfEKe8ZykcexzsKs33gitiwB`
- Временный текущий Production: `dpl_3eTmKcXz1YhzFPhtY5P8CSdie4Ak`
- Выполнен rollback на предыдущий deployment, затем восстановлена текущая версия через Promote.
- После восстановления `https://vet-mauve.vercel.app/api/health` ответил `ok: true`.
- [Deployment, оставленный активным в Production](https://vercel.com/llchinesechild/vet/3eTmKcXz1YhzFPhtY5P8CSdie4Ak)
- [История Production deployments](https://vercel.com/llchinesechild/vet/deployments)

## Проверка мониторинга

- Для проверки создан отдельный Preview `dpl_Hb7eBViaFx5p25kKNyLf5wMh3bMo` с временным тестовым URL через параметры только этого deployment. Значения окружений проекта и Production не менялись.
- Запрос: `GET /api/health`
- Результат: HTTP 503; событие `vet.health_check_failed`, dependency `supabase_auth`, reason `network_error`, errorName `TypeError`.
- Время события: `2026-12-18 00:10:01 UTC`.
- [Тестовый Preview deployment](https://vercel.com/llchinesechild/vet/Hb7eBViaFx5p25kKNyLf5wMh3bMo)
- [Runtime Logs проекта](https://vercel.com/llchinesechild/vet/logs)
- Фильтр в Logs: Environment `Preview`, Deployment `dpl_Hb7eBViaFx5p25kKNyLf5wMh3bMo`, Level `Error`.
- Скриншот события: [kt4-vercel-runtime-log.png](kt4-vercel-runtime-log.png).

После проверки создан чистый Preview без временного URL: [здоровый Preview](https://vercel.com/llchinesechild/vet/Cm5KZa1aDHHYUfPmru1wL7X4iKDP). Его `/api/health` и Production `/api/health` проверены повторно; оба ответа содержали `ok: true`.

Событие можно повторно получить командой:

```sh
vercel logs runtime --deployment dpl_Hb7eBViaFx5p25kKNyLf5wMh3bMo --query 'level:error' --since 5m --json
```
