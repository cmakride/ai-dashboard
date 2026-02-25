import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

export async function pickDirectory() {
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

    const { stdout } = await execAsync(command);
    return stdout.trim();
}
