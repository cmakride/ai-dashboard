import { query } from "@anthropic-ai/claude-agent-sdk";

export async function validateApiKey(apiKey) {
    if (!apiKey || apiKey === 'undefined') {
        throw new Error("Missing API Key: Please set ANTHROPIC_API_KEY in your .env file.");
    }

    const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
            'x-api-key': apiKey,
            'anthropic-version': '2023-06-01',
            'content-type': 'application/json'
        },
        body: JSON.stringify({
            model: "claude-sonnet-4-20250514",
            max_tokens: 1024,
            messages: [{ role: "user", content: "Handshake ping." }]
        })
    });

    if (!response.ok) {
        const errorData = await response.json();
        console.error("❌ API Validation Failed:", errorData);

        if (response.status === 401) throw new Error("Invalid API Key.");
        if (response.status === 402) throw new Error("Insufficient Credits/Balance.");
        throw new Error("API Authentication Failed.");
    }

    const data = await response.json();
    return data.usage;
}

export function createClaudeSession(prompt, projectPath, apiKey) {
    return query({
        prompt: prompt,
        options: {
            cwd: projectPath,
            env: {
                ANTHROPIC_API_KEY: apiKey
            },
            allowedTools: ["ReadFile", "LS", "Bash"],
        }
    });
}
