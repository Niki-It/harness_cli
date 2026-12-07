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

`api.ts` скрывает подключение, авторизацию, имена удалённых методов и JSON-RPC. Сейчас типы запроса/ответа повторяют контракт серверного плагина Agents; общей библиотеки пока нет. При изменении серверного контракта клиентский файл нужно обновлять вручную. В будущем этот модуль и вычисление адреса можно вынести в общий npm-пакет, а контракты сделать общими для клиента и Core.

Клиент завершает только собственное соединение; Core продолжает работать. При ENOENT проверьте, что Core уже запущен от того же пользователя. При ошибке Unauthorized проверьте токен.
