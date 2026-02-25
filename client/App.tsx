import {useEffect, useState} from 'react'
import {io} from "socket.io-client";
import './App.css'
import SelectProjectPath from "./components/SelectProjectPath.tsx";

const socket = io('http://localhost:4000');

function App() {
    const [logs, setLogs] = useState<string[]>([]);
    const [projectPath, setProjectPath] = useState<string>("");
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    useEffect(() => {
        socket.on('agent-error', (errorText: string) => {
            console.error("Backend Error:", errorText);
            setErrorMessage(errorText);
        });

        return () => {
            socket.off('agent-error');
        };
    }, []);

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
            projectPath,
            prompt: 'Explain what App.tsx does in this project.'
        });
    };

    return (
        <div className="p-10">
            {/* 2. Path Selection Component */}
            <SelectProjectPath socket={socket} onPathSelected={setProjectPath} />
            {errorMessage && (
                <div className="bg-red-900/50 border border-red-500 text-red-200 p-4 rounded mb-4">
                    <strong>⚠️ Error:</strong> {errorMessage}
                    <button
                        onClick={() => setErrorMessage(null)}
                        className="ml-4 underline text-xs"
                    >
                        Dismiss
                    </button>
                </div>
            )}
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
