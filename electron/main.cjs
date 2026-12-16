const { app, ipcMain } = require('electron');
const { updateElectronApp } = require('update-electron-app');
const config = require('./core/config.cjs');
const { createLogger, escapeHtml } = require('./core/logger.cjs');
const { registerAppScheme } = require('./network/appProtocol.cjs');
const { registerAuthIpcHandlers } = require('./ipc/authIpc.cjs');
const { handleSquirrelEvent } = require('./squirrel/squirrel.cjs');
const { registerErrorHandlers } = require('./core/errorHandlers.cjs');
const { registerAppLifecycle } = require('./core/registerAppLifecycle.cjs');

app.setPath('userData', config.USER_DATA_DIR);
const { log, logFile: LOG_FILE } = createLogger(config.USER_DATA_DIR);

const isSquirrelEvent = handleSquirrelEvent({
  setupWizardPath: config.SETUP_WIZARD_PATH,
  log,
});

if (!isSquirrelEvent) {
  if (app.isPackaged) {
    updateElectronApp({
      updateInterval: '10 minutes',
      logger: {
        log: (message) => log('info', message),
        info: (message) => log('info', message),
        warn: (message) => log('warn', message),
        error: (message) => log('error', message),
      },
    });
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
}

ipcMain.handle('app:get-version', () => app.getVersion());
