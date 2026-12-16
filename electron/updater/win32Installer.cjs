const path = require('path');
const { spawn } = require('child_process');
const { shell } = require('electron');
const { appendUpdaterLog } = require('./updaterLog.cjs');

/**
 * @param {{ installerPath: string, targetExePath: string, logPath: string, onExit: () => void }} params
 */
function launchWindowsInstaller({ installerPath, targetExePath, logPath, onExit }) {
  const escapedInstaller = String(installerPath).replace(/'/g, "''");
  const escapedExe = String(targetExePath).replace(/'/g, "''");
  const escapedLog = String(logPath).replace(/'/g, "''");
  const exeNameWithoutExt = path
    .basename(targetExePath, path.extname(targetExePath))
    .replace(/'/g, "''");

  const psCommand = [
    `$log = '${escapedLog}';`,
    `Add-Content -Path $log -Value "[$(Get-Date -Format o)] Menunggu proses ${exeNameWithoutExt} keluar...";`,
    `for ($i = 0; $i -lt 30; $i++) {`,
    `  if (-not (Get-Process -Name '${exeNameWithoutExt}' -ErrorAction SilentlyContinue)) { break }`,
    `  Start-Sleep -Milliseconds 300`,
    `}`,
    `Add-Content -Path $log -Value "[$(Get-Date -Format o)] Menjalankan installer: ${escapedInstaller}";`,
    `$proc = Start-Process -FilePath '${escapedInstaller}' -ArgumentList '/S' -PassThru -Wait;`,
    `Add-Content -Path $log -Value "[$(Get-Date -Format o)] Installer selesai (ExitCode=$($proc.ExitCode)).";`,
    `Start-Sleep -Seconds 1;`,
    `if (Test-Path '${escapedExe}') {`,
    `  Add-Content -Path $log -Value "[$(Get-Date -Format o)] Menyalakan ulang aplikasi: ${escapedExe}";`,
    `  Start-Process -FilePath '${escapedExe}'`,
    `} else {`,
    `  Add-Content -Path $log -Value "[$(Get-Date -Format o)] Executable tujuan tidak ditemukan: ${escapedExe}"`,
    `}`,
  ].join(' ');

  const child = spawn(
    'powershell.exe',
    ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-Command', psCommand],
    {
      detached: true,
      stdio: 'ignore',
      windowsHide: true,
    }
  );

  child.on('error', (err) => {
    appendUpdaterLog(
      logPath,
      `Gagal spawn powershell.exe (${err.message}), fallback ke shell.openPath`
    );
    shell.openPath(installerPath).finally(() => onExit());
  });

  child.unref();
  onExit();
}

module.exports = {
  launchWindowsInstaller,
};
