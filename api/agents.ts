import type { MessageConnection } from "vscode-jsonrpc/node.js";
import type {
    AgentsAPI,
    CreateAgentResponse
} from "@harness/contracts/agents";

export function createAgentsApi(
    rpc: MessageConnection,
    isClosed: () => boolean
): AgentsAPI
{
    return {
        async agent_create(request)
        {
            if (isClosed())
            {
                throw new Error("Core connection is closed");
            }

            return await rpc.sendRequest<CreateAgentResponse>(
                "agent_create" satisfies keyof AgentsAPI,
                request
            );
        },

        on(event, handler)
        {
            if (isClosed())
            {
                throw new Error("Core connection is closed");
            }

            const subscription = rpc.onNotification(event, handler);

            return () => subscription.dispose();
        }
    };
}
