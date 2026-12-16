const path = require('path');
const { spawn } = require('child_process');
const { BrowserWindow, app } = require('electron');
const { appendUpdaterLog } = require('./updaterLog.cjs');
const { launchWindowsInstaller } = require('./win32Installer.cjs');

function exitAppCleanly() {
  for (const win of BrowserWindow.getAllWindows()) {
    if (!win.isDestroyed()) {
      win.destroy();
    }
  }

  setTimeout(() => {
    app.exit(0);
  }, 400);
}

/** @param {string} installerPath */
function launchInstallerAndRestart(installerPath) {
  const targetExePath = process.execPath;
  const logPath = path.join(app.getPath('userData'), 'updater-restart.log');

  appendUpdaterLog(
    logPath,
    `Memulai instalasi update. installer=${installerPath}, exec=${targetExePath}`
  );

  if (process.platform === 'win32') {
    launchWindowsInstaller({
      installerPath,
      targetExePath,
      logPath,
      onExit: exitAppCleanly,
    });
    return;
  }

  const child = spawn(installerPath, [], {
    detached: true,
    stdio: 'ignore',
  });

  child.on('error', (err) => {
    appendUpdaterLog(logPath, `Gagal menjalankan installer: ${err.message}`);
    console.error('[Updater] Failed to launch installer:', err.message);
  });

  child.unref();
  exitAppCleanly();
}

module.exports = {
  appendUpdaterLog,
  exitAppCleanly,
  launchInstallerAndRestart,
};
