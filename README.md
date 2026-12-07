# Harness CLI

Отдельный TypeScript-клиент для Harness Core. Одно IPC-соединение для всех модулей, Request–Response и события Core → CLI. Harness и Cordis в CLI не нужны.

## Запуск (Node.js 24)

Репозитории расположены рядом: `harness_core/` и `harness_cli/`.
В Core сначала выполните `npm run pack:api`, затем запустите Core.
В CLI:

```powershell
npm install
npm run check
npm run run -- "Привет, расскажи о себе"
```

Если `.env` ещё нет, скопируйте `.env.example` в `.env` и задайте тот же `CORE_TOKEN`, что в Core. Существующий `.env` не заменяйте. Без аргументов CLI запрашивает промпт в терминале.

## API

```typescript
import { connect, disconnect } from "./api/index.ts";

const { agents } = await connect();

const unsubscribe = agents.on("agent_status", event =>
{
    console.log(`[Agent ${event.agentId}] ${event.status}`);
});

try
{
    const result = await agents.agent_create({ prompt: "Привет!" });
    console.log(result.response);
}
finally
{
    unsubscribe();
    disconnect();
}
```

`api/index.ts` отвечает за соединение и авторизацию. `api/agents.ts` реализует `AgentsAPI` из общего пакета. Новые модули добавляются аналогично в `api/` и возвращаются из `connect()` с тем же соединением. Одновременно допускается одно активное или устанавливаемое соединение; повторное подключение возможно после `disconnect()` или разрыва. Старые объекты API не переключаются на новое соединение.

`agents.on()` типизирован через `AgentEvents` из общего пакета. Подписку нужно установить до отправки команды; `unsubscribe()` удаляет её. Используйте один обработчик каждого имени события на соединение; перед повторной подпиской удалите предыдущую. Асинхронный обработчик может ожидать операцию, не блокируя приём других событий, но должен самостоятельно перехватывать свои ошибки. События не сохраняются при отключении. Обычный запуск CLI выводит `running`, затем `completed`, затем итоговый текст при успешном выполнении агента.

## Обновление контрактов

После `npm run pack:api` в Core выполните в CLI:

```powershell
npm run update:api
npm run check
```

CLI устанавливает tgz прямо из `../harness_core/api-package/`. Копировать архив не нужно. При изменении имени каталога или версии пакета обновите путь в `package.json` и в скрипте `update:api`. Сохраняйте `package-lock.json` в Git. В VS Code доступны `run`, `check`, `update:api`.

При переходе с предыдущей версии удалите старый `api.ts` в корне CLI и, если больше не используется, каталог `contracts/`. Обратные запросы и Progress не входят в этот API.
