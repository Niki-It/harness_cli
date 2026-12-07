# Harness CLI

Отдельный TypeScript-клиент для работающего harness-core-rpc-server. Не запускает Harness и не требует пакетов DeepSeek. Использует тот же `vscode-jsonrpc` 8.2.1 и то же вычисление IPC-адреса, что и Core.

## Запуск (Node.js 24)

```powershell
npm install
Copy-Item .env.example .env
```

В `.env` укажите `CORE_TOKEN`, совпадающий с токеном Core. API-ключ модели клиенту не нужен. Запустите Core отдельно, от того же пользователя ОС.

```powershell
npm run check
npm run run -- "Привет, расскажи о себе"
```

Без аргументов `npm run run` запрашивает промпт в терминале. В VS Code доступны задачи `run` и `check`.

## API

```typescript
import { connect } from "./api.ts";

const api = await connect();

try
{
    const result = await api.agent_create({ prompt: "Привет!" });
    console.log(result.response);
}
finally
{
    api.close();
}
```

`api.ts` скрывает подключение, авторизацию, имена удалённых методов и JSON-RPC. Типы запросов и ответов импортируются из `@harness/contracts/agents`. Архив контракта находится в `contracts/` и устанавливается автоматически при `npm install`. При обновлении контракта соберите новый tgz в Core, скопируйте в `contracts/` и выполните `npm install ./contracts/harness-contracts-<version>.tgz` (подставьте фактическую версию).

Клиент завершает только собственное соединение; Core продолжает работать. При ENOENT проверьте, что Core уже запущен от того же пользователя. При ошибке Unauthorized проверьте токен.
