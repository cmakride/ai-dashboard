import {useState, useEffect} from 'react';
import {FolderOpen, CheckCircle, Search} from 'lucide-react';
import {Socket} from 'socket.io-client';

interface Props {
    socket: Socket;
    onPathSelected: (path: string) => void;
}

export default function SelectProjectPath({socket, onPathSelected}: Props) {
    const [currentPath, setCurrentPath] = useState<string>("");

    useEffect(() => {
        socket.on('directory-selected', (path: string) => {
            setCurrentPath(path);
            onPathSelected(path);
        });
        return () => {
            socket.off('directory-selected');
        };
    }, [socket, onPathSelected]);

    return (
        <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 shadow-xl">
            <div className="flex items-center justify-between mb-4">
                <h2 className="text-white font-bold flex items-center gap-2 text-sm uppercase tracking-widest">
                    <Search size={16} className="text-blue-400"/>
                    Project Configuration
                </h2>
            </div>

            <div className="flex gap-3">
                <div className="flex-1 relative group">
                    <input
                        type="text"
                        readOnly
                        placeholder="Click browse to find your project..."
                        value={currentPath}
                        className="w-full bg-slate-900 border border-slate-600 rounded-lg py-3 px-4 text-slate-200 text-sm focus:outline-none focus:border-blue-500 transition-all"
                    />
                    {currentPath && (
                        <CheckCircle className="absolute right-3 top-3 text-green-500 animate-in zoom-in" size={20}/>
                    )}
                </div>

                <button
                    onClick={() => socket.emit('pick-directory')}
                    className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white px-6 py-3 rounded-lg font-bold transition-all active:scale-95 shadow-lg"
                >
                    <FolderOpen size={20}/>
                    Browse
                </button>
            </div>
        </div>
    );
}
