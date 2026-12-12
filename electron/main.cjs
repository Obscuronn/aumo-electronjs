const { app, ipcMain } = require('electron');
const config = require('./config.cjs');
const { createLogger, escapeHtml } = require('./logger.cjs');
const { registerAppScheme } = require('./protocol.cjs');
const { handleSquirrelEvent } = require('./squirrel/squirrel.cjs');
const { registerErrorHandlers } = require('./error-handlers.cjs');
const { registerAppLifecycle } = require('./lifecycle.cjs');

app.setPath('userData', config.USER_DATA_DIR);
const { log, logFile: LOG_FILE } = createLogger(config.USER_DATA_DIR);

const isSquirrelEvent = handleSquirrelEvent({
  setupWizardPath: config.SETUP_WIZARD_PATH,
  log,
});

if (!isSquirrelEvent) {
  registerAppScheme();
  registerErrorHandlers({ partitionName: config.PARTITION_NAME, log });
  registerAppLifecycle({
    config,
    log,
    escapeHtml,
    logFile: LOG_FILE,
  });
}

ipcMain.handle('app:get-version', () => app.getVersion());
