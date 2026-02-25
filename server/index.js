import 'dotenv/config';
import express from 'express';
import {createServer} from 'http';
import * as fs from "node:fs";
import {Server} from 'socket.io';
import cors from 'cors';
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
    console.log("API KEY: ", process.env.ANTHROPIC_API_KEY)

    socket.on('run-task', async ({projectPath, prompt}) => {
        if (!process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_API_KEY === 'undefined') {
            console.log("THIS HIT")
            socket.emit('agent-error', "Missing API Key: Please set ANTHROPIC_API_KEY in your .env file.");
            return;
        }
        if (!fs.existsSync(projectPath)) {
            console.log("THIS HIT Project PATH=",projectPath)
            socket.emit('agent-error', `Path Error: The directory "${projectPath}" does not exist on this machine.`);
            return;
        }

        console.log(`🚀 Task Started! Project: ${projectPath}`);
        console.log(`📝 Prompt: ${prompt}`);

        try {
            console.log("Validating API Key with a ping...");
            // You can use a standard fetch or a mini-query here to see if it rejects
        } catch (e) {
            socket.emit('agent-error', "API Authentication Failed. Check your balance at console.anthropic.com");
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