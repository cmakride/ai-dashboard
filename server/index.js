import 'dotenv/config';
import express from 'express';
import {createServer} from 'http';
import * as fs from "node:fs";
import {Server} from 'socket.io';
import cors from 'cors';
import {exec} from 'child_process';
import {promisify} from 'util';

const execAsync = promisify(exec);
import {query} from "@anthropic-ai/claude-agent-sdk";

const app = express();
app.use(cors());

const server = createServer(app);
const io = new Server(server, {
    cors: {
        origin: "http://localhost:5173", // Vite's default port
        methods: ["GET", "POST"]
    }
});

io.on('connection', (socket) => {
    console.log('✅ Client connected:', socket.id);
    // console.log("API KEY: ", process.env.ANTHROPIC_API_KEY)



    socket.on('pick-directory', async () => {
        let command = '';

        if (process.platform === 'win32') {
            // Windows: Use PowerShell to open a folder picker
            command = `powershell -Command "Add-Type -AssemblyName System.Windows.Forms; $f = New-Object System.Windows.Forms.FolderBrowserDialog; if ($f.ShowDialog() -eq 'OK') { $f.SelectedPath }"`;
        } else if (process.platform === 'darwin') {
            // macOS: Use AppleScript to open a folder picker
            command = `osascript -e 'POSIX path of (choose folder with prompt "Select your project folder:")'`;
        } else {
            // Linux: Requires zenity to be installed
            command = `zenity --file-selection --directory`;
        }

        try {
            const {stdout} = await execAsync(command);
            const selectedPath = stdout.trim();
            if (selectedPath) {
                socket.emit('directory-selected', selectedPath);
            }
        } catch (err) {
            console.error("Picker Error:", err);
            socket.emit('agent-error', "Folder picker was cancelled or failed.");
        }
    });

    socket.on('run-task', async ({projectPath, prompt}) => {
        if (!process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_API_KEY === 'undefined') {
            socket.emit('agent-error', "Missing API Key: Please set ANTHROPIC_API_KEY in your .env file.");
            return;
        }
        if (!fs.existsSync(projectPath)) {
            console.log("THIS HIT Project PATH=", projectPath)
            socket.emit('agent-error', `Path Error: The directory "${projectPath}" does not exist on this machine.`);
            return;
        }

        console.log(`🚀 Task Started! Project: ${projectPath}`);
        console.log(`📝 Prompt: ${prompt}`);

        try {
            console.log("🔍 Running API Handshake...");

            const response = await fetch('https://api.anthropic.com/v1/messages', {
                method: 'POST',
                headers: {
                    'x-api-key': process.env.ANTHROPIC_API_KEY,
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

                // Customize the message based on common Anthropic errors
                let userFriendlyError = "API Authentication Failed.";
                if (response.status === 401) userFriendlyError = "Invalid API Key.";
                if (response.status === 402) userFriendlyError = "Insufficient Credits/Balance.";

                socket.emit('agent-error', userFriendlyError);
                return;
            }
            console.log("RESPONSE",response);
            console.log("✅ Handshake successful. Credits verified.");
        } catch (e) {
            console.error("❌ Network or Fetch Error:", e);
            socket.emit('agent-error', "Could not connect to Anthropic. Check your internet.");
            return;
        }

        // try {
        //     const session = query({
        //         prompt: prompt,
        //         options: {
        //             cwd: projectPath,
        //             env: {
        //                 ANTHROPIC_API_KEY: process.env.ANTHROPIC_API_KEY
        //             },
        //             allowedTools: ["ReadFile", "LS", "Bash"],
        //         }
        //     });
        //
        //     console.log("🤖 Claude Session Initialized. Waiting for events...");
        //
        //     for await (const message of session) {
        //         // LOG EVERYTHING TO YOUR TERMINAL SO YOU CAN SEE IT
        //         console.log(`📥 Event Type: ${message.type}`);
        //
        //         // Stream to React
        //         socket.emit('agent-update', message);
        //
        //         if (message.type === 'text') {
        //             console.log(`💬 Claude says: ${message.text.substring(0, 50)}...`);
        //         }
        //         if (message.type === 'tool_use') {
        //             console.log(`🛠️ Claude is using tool: ${message.toolName}`);
        //         }
        //     }
        //
        //     console.log("🏁 Session Complete.");
        // } catch (error) {
        //     console.error('❌ SDK ERROR:', error);
        //     socket.emit('agent-error', error.message);
        // }
    });
});

server.listen(4000, () => {
    console.log('Backend Bridge running on http://localhost:4000');
});