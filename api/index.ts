import { once } from "node:events";
import { createConnection } from "node:net";
import { createMessageConnection } from "vscode-jsonrpc/node.js";
import type { MessageConnection } from "vscode-jsonrpc/node.js";
import type { AgentsAPI } from "@harness/contracts/agents";
import { getEndpoint } from "../ipc-endpoint.ts";
import { createAgentsApi } from "./agents.ts";

export interface HarnessApi
{
    agents: AgentsAPI;
}

let closeConnection: (() => void) | undefined;

export function disconnect(): void
{
    closeConnection?.();
}

export async function connect(): Promise<HarnessApi>
{
    if (closeConnection)
    {
        throw new Error("Core connection already active");
    }

    const token = process.env.CORE_TOKEN;

    if (!token || token.length < 24)
    {
        throw new Error("CORE_TOKEN is required (at least 24 characters)");
    }

    const socket = createConnection(getEndpoint());
    const controller = new AbortController();
    let rpc: MessageConnection | undefined;
    let closed = false;

    function close(): void
    {
        if (closed)
        {
            return;
        }

        closed = true;
        closeConnection = undefined;
        controller.abort();
        rpc?.dispose();
        socket.destroy();
    }

    closeConnection = close;

    try
    {
        const connected = once(socket, "connect", { signal: controller.signal });

        socket.once("close", close);
        socket.on("error", close);

        await connected;

        controller.signal.throwIfAborted();

        const connection = createMessageConnection(socket, socket);
        rpc = connection;

        connection.onClose(close);
        connection.onError(close);
        connection.listen();

        const result = await connection.sendRequest<{ authenticated: boolean }>(
            "rpc/authenticate",
            { token }
        );

        if (result?.authenticated !== true)
        {
            throw new Error("Core authentication failed");
        }

        controller.signal.throwIfAborted();

        return {
            agents: createAgentsApi(connection, () => closed)
        };
    }
    catch (error)
    {
        close();
        throw error;
    }
}
