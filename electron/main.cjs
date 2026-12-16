const { app, ipcMain } = require('electron');
const { autoUpdater } = require('electron-updater');
const config = require('./core/config.cjs');
const { createLogger, escapeHtml } = require('./core/logger.cjs');
const { registerAppScheme } = require('./network/appProtocol.cjs');
const { registerAuthIpcHandlers } = require('./ipc/authIpc.cjs');
const { registerErrorHandlers } = require('./core/errorHandlers.cjs');
const { registerAppLifecycle } = require('./core/registerAppLifecycle.cjs');

app.setPath('userData', config.USER_DATA_DIR);
const { log, logFile: LOG_FILE } = createLogger(config.USER_DATA_DIR);

function setupAutoUpdater() {
  if (!app.isPackaged) {
    return;
  }

  autoUpdater.logger = {
    info: (message) => log('info', `[autoUpdater] ${message}`),
    warn: (message) => log('warn', `[autoUpdater] ${message}`),
    error: (message) => log('error', `[autoUpdater] ${message}`),
    debug: (message) => log('debug', `[autoUpdater] ${message}`),
  };

  // Unduh pembaruan secara otomatis di latar belakang; pasang saat keluar atau dipicu dari renderer
  autoUpdater.autoDownload = true;
  autoUpdater.autoInstallOnAppQuit = true;

  autoUpdater.on('checking-for-update', () => {
    log('info', 'Checking for application updates...');
  });

  autoUpdater.on('update-available', (info) => {
    log('info', `Update available: v${info.version}`);
  });

  autoUpdater.on('update-not-available', (info) => {
    log('info', `No update available. Current version: v${info.version}`);
  });

  autoUpdater.on('error', (err) => {
    log('error', `Auto-updater error: ${err === null || err === undefined ? 'unknown' : err.message || String(err)}`);
  });

  autoUpdater.on('update-downloaded', (info) => {
    log('info', `Update downloaded: v${info.version}. Will install on quit or restart.`);
  });

  const checkUpdates = () => {
    autoUpdater.checkForUpdates().catch((err) => {
      log('error', `Failed to check for updates: ${err?.message || String(err)}`);
    });
  };

  checkUpdates();
  setInterval(checkUpdates, 10 * 60 * 1000);
}

registerAppScheme();
registerAuthIpcHandlers({ userDataDir: config.USER_DATA_DIR, log });
registerErrorHandlers({ partitionName: config.PARTITION_NAME, log });
registerAppLifecycle({
  config,
  log,
  escapeHtml,
  logFile: LOG_FILE,
});

app.whenReady().then(() => {
  setupAutoUpdater();
});

ipcMain.handle('app:get-version', () => app.getVersion());
