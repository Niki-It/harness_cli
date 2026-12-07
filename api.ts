import { once } from "node:events";
import { createConnection } from "node:net";
import { createMessageConnection } from "vscode-jsonrpc/node.js";
import { getEndpoint } from "./ipc-endpoint.ts";

export interface CreateAgentRequest
{
    prompt: string;
}

export interface CreateAgentResponse
{
    response: string;
}

export interface HarnessApi
{
    agent_create(request: CreateAgentRequest): Promise<CreateAgentResponse>;
    close(): void;
}

export async function connect(): Promise<HarnessApi>
{
    const token = process.env.CORE_TOKEN;

    if (!token || token.length < 24)
    {
        throw new Error("CORE_TOKEN is required (at least 24 characters)");
    }

    const socket = createConnection(getEndpoint());

    try
    {
        await once(socket, "connect");
    }
    catch (error)
    {
        socket.destroy();
        throw error;
    }

    const rpc = createMessageConnection(socket, socket);
    let closed = false;

    function close(): void
    {
        if (closed)
        {
            return;
        }

        closed = true;
        rpc.dispose();
        socket.destroy();
    }

    socket.once("close", close);
    socket.on("error", close);
    rpc.onClose(close);
    rpc.onError(close);
    rpc.listen();

    try
    {
        const result = await rpc.sendRequest<{ authenticated: boolean }>(
            "rpc/authenticate",
            { token }
        );

        if (result?.authenticated !== true)
        {
            throw new Error("Core authentication failed");
        }
    }
    catch (error)
    {
        close();
        throw error;
    }

    return {
        async agent_create(request: CreateAgentRequest): Promise<CreateAgentResponse>
        {
            if (closed)
            {
                throw new Error("Core connection is closed");
            }

            return await rpc.sendRequest<CreateAgentResponse>(
                "agent_create",
                request
            );
        },

        close
    };
}
