const { app, BrowserWindow, session } = require('electron');
const { registerAppProtocolHandler } = require('../network/appProtocol.cjs');
const { registerUpdaterIpc, registerAppReleaseIpc } = require('../updater/updater.cjs');
const { scheduleBackgroundUpdates } = require('../updater/updateScheduler.cjs');
const { registerWindowIpcHandlers } = require('../window/mainWindow.cjs');
const { createMainWindowFactory } = require('../window/windowFactory.cjs');
const { configureSessionHeaders } = require('../network/session.cjs');

/**
 * @param {{
 *   config: {
 *     PARTITION_NAME: string,
 *     APP_URL: string,
 *     DEV_URL: string,
 *     API_ORIGIN: string,
 *     APP_ORIGIN: string,
 *     PRELOAD_PATH: string,
 *     isDev: boolean,
 *     AUTO_DEVTOOLS: boolean,
 *   },
 *   log: (level: string, message: string, meta?: unknown) => void,
 *   escapeHtml: (value: string) => string,
 *   logFile: string,
 * }} deps
 */
function registerAppLifecycle({ config, log, escapeHtml, logFile }) {
  const { PARTITION_NAME, API_ORIGIN, APP_ORIGIN, isDev } = config;
  const openMainWindow = createMainWindowFactory({ config, log, escapeHtml, logFile });

  app.whenReady().then(async () => {
    log(
      'info',
      `[start] v${app.getVersion()} packaged=${app.isPackaged} electron=${process.versions.electron}`
    );

    const customSession = session.fromPartition(PARTITION_NAME);

    if (!isDev) {
      await registerAppProtocolHandler(customSession, log);
    }

    registerUpdaterIpc();
    registerAppReleaseIpc();
    registerWindowIpcHandlers();
    configureSessionHeaders(customSession, {
      apiOrigin: API_ORIGIN,
      appOrigin: APP_ORIGIN,
    });

    openMainWindow();
    scheduleBackgroundUpdates({ isDev });

    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) openMainWindow();
    });
  });

  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
  });
}

module.exports = {
  registerAppLifecycle,
};
