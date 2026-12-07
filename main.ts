import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";
import { connect, disconnect } from "./api/index.ts";

async function main(): Promise<void>
{
    let prompt = process.argv.slice(2).join(" ").trim();

    if (!prompt)
    {
        const reader = createInterface({ input: stdin, output: stdout });

        try
        {
            prompt = (await reader.question("Prompt: ")).trim();
        }
        finally
        {
            reader.close();
        }
    }

    if (!prompt)
    {
        throw new Error("Prompt must not be empty");
    }

    const { agents } = await connect();

    try
    {
        const result = await agents.agent_create({ prompt });
        console.log(result.response);
    }
    finally
    {
        disconnect();
    }
}

main().catch(error =>
{
    console.error("[CLI]", error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
});
