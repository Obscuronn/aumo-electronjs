const { app, shell } = require('electron');
const path = require('path');
const { spawn } = require('child_process');
const { appendUpdaterLog, exitAppCleanly } = require('./updaterProcess.cjs');

/** @param {string} installerPath @param {string} targetExePath @param {string} logPath */
function buildWindowsRestartCommand(installerPath, targetExePath, logPath) {
  const escInstaller = String(installerPath).replace(/'/g, "''");
  const escExe = String(targetExePath).replace(/'/g, "''");
  const escLog = String(logPath).replace(/'/g, "''");
  const exeName = path.basename(targetExePath, path.extname(targetExePath)).replace(/'/g, "''");

  return [
    `$log = '${escLog}';`,
    `Add-Content -Path $log -Value "[$(Get-Date -Format o)] Menunggu proses ${exeName} keluar...";`,
    `for ($i = 0; $i -lt 30; $i++) {`,
    `  if (-not (Get-Process -Name '${exeName}' -ErrorAction SilentlyContinue)) { break }`,
    `  Start-Sleep -Milliseconds 300`,
    `}`,
    `Add-Content -Path $log -Value "[$(Get-Date -Format o)] Menjalankan installer: ${escInstaller}";`,
    `$proc = Start-Process -FilePath '${escInstaller}' -ArgumentList '/S' -PassThru -Wait;`,
    `Add-Content -Path $log -Value "[$(Get-Date -Format o)] Installer selesai (ExitCode=$($proc.ExitCode)).";`,
    `Start-Sleep -Seconds 1;`,
    `if (Test-Path '${escExe}') {`,
    `  Add-Content -Path $log -Value "[$(Get-Date -Format o)] Menyalakan ulang aplikasi: ${escExe}";`,
    `  Start-Process -FilePath '${escExe}'`,
    `} else { Add-Content -Path $log -Value "[$(Get-Date -Format o)] Executable tidak ditemukan: ${escExe}" }`,
  ].join(' ');
}

/** @param {string} installerPath */
function launchInstallerAndRestart(installerPath) {
  const targetExePath = process.execPath;
  const logPath = path.join(app.getPath('userData'), 'updater-restart.log');
  appendUpdaterLog(logPath, `Memulai instalasi update. installer=${installerPath}, exec=${targetExePath}`);

  if (process.platform === 'win32') {
    const psCommand = buildWindowsRestartCommand(installerPath, targetExePath, logPath);
    const child = spawn(
      'powershell.exe',
      ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-Command', psCommand],
      { detached: true, stdio: 'ignore', windowsHide: true }
    );
    child.on('error', (err) => {
      appendUpdaterLog(logPath, `Gagal spawn powershell.exe (${err.message}), fallback ke shell.openPath`);
      shell.openPath(installerPath).finally(() => exitAppCleanly());
    });
    child.unref();
    exitAppCleanly();
    return;
  }

  const child = spawn(installerPath, [], { detached: true, stdio: 'ignore' });
  child.on('error', (err) => {
    appendUpdaterLog(logPath, `Gagal menjalankan installer: ${err.message}`);
    console.error('[Updater] Failed to launch installer:', err.message);
  });
  child.unref();
  exitAppCleanly();
}

module.exports = { launchInstallerAndRestart };
