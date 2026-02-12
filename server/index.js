import express from 'express';
import {createServer} from 'http';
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
    console.log('Client connected:', socket.id);

    socket.on('run-task', async ({projectPath, prompt}) => {
        try {
            // The Claude SDK initialization
            const session = query({
                prompt: prompt,
                options: {
                    cwd: projectPath, // This points to your OTHER project
                    allowedTools: ["ReadFile", "LS", "Bash"]
                }
            });

            for await (const message of session) {
                // Stream every "thought" and "output" back to React
                socket.emit('agent-update', message);
            }
        } catch (error) {
            socket.emit('agent-error', error.message);
        }
    });
});

server.listen(4000, () => {
    console.log('Backend Bridge running on http://localhost:4000');
});