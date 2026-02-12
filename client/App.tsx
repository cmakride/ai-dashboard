import {useEffect, useState} from 'react'
import {io} from "socket.io-client";
import './App.css'

const socket = io('http://localhost:4000');

function App() {
    const [logs, setLogs] = useState<string[]>([]);

    useEffect(() => {
        socket.on('agent-update', (message) => {
            // Append Claude's streaming output to your UI state
            if (message.type === 'text') {
                setLogs((prev) => [...prev, message.text]);
            }
        });

        return () => {
            socket.off('agent-update');
        };
    }, []);

    const startTask = () => {
        socket.emit('run-task', {
            projectPath: '/Users/you/Desktop/MyProject',
            prompt: 'Explain what App.tsx does in this project.'
        });
    };

    return (
        <div className="p-10">
            <button onClick={startTask} className="bg-blue-500 text-white p-2 rounded">
                Start Claude Analysis
            </button>
            <div className="mt-4 bg-black text-green-400 p-4 font-mono h-64 overflow-y-auto">
                {logs.map((log, i) => <div key={i}>{log}</div>)}
            </div>
        </div>
    );
}

export default App
