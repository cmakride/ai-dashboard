import * as fs from "node:fs";
import { pickDirectory } from '../utils/folderPicker.js';
import { validateApiKey, createClaudeSession } from '../services/anthropicService.js';

export function setupSocketHandlers(io) {
    io.on('connection', (socket) => {
        console.log('✅ Client connected:', socket.id);

        socket.on('pick-directory', async () => {
            try {
                const selectedPath = await pickDirectory();
                if (selectedPath) {
                    socket.emit('directory-selected', selectedPath);
                }
            } catch (err) {
                console.error("Picker Error:", err);
                socket.emit('agent-error', "Folder picker was cancelled or failed.");
            }
        });

        socket.on('run-task', async ({ projectPath, prompt }) => {
            const apiKey = process.env.ANTHROPIC_API_KEY;

            try {
                await validateApiKey(apiKey);

                if (!fs.existsSync(projectPath)) {
                    console.log("THIS HIT Project PATH=", projectPath);
                    socket.emit('agent-error', `Path Error: The directory "${projectPath}" does not exist on this machine.`);
                    return;
                }

                console.log(`🚀 Task Started! Project: ${projectPath}`);
                console.log(`📝 Prompt: ${prompt}`);
                console.log("✅ Handshake successful. Credits verified.");

                // Note: The original code had the session logic commented out.
                // I will keep it commented out or structure it so it can be easily enabled.
                /*
                const session = createClaudeSession(prompt, projectPath, apiKey);
                console.log("🤖 Claude Session Initialized. Waiting for events...");

                for await (const message of session) {
                    console.log(`📥 Event Type: ${message.type}`);
                    socket.emit('agent-update', message);

                    if (message.type === 'text') {
                        console.log(`💬 Claude says: ${message.text.substring(0, 50)}...`);
                    }
                    if (message.type === 'tool_use') {
                        console.log(`🛠️ Claude is using tool: ${message.toolName}`);
                    }
                }
                console.log("🏁 Session Complete.");
                */

            } catch (error) {
                console.error('❌ Error:', error.message);
                socket.emit('agent-error', error.message);
            }
        });
    });
}
