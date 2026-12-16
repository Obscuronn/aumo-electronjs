const { createMainWindow } = require('./mainWindow.cjs');

/**
 * @param {{
 *   config: {
 *     PARTITION_NAME: string,
 *     APP_URL: string,
 *     DEV_URL: string,
 *     PRELOAD_PATH: string,
 *     isDev: boolean,
 *     AUTO_DEVTOOLS: boolean,
 *   },
 *   log: (level: string, message: string, meta?: unknown) => void,
 *   escapeHtml: (value: string) => string,
 *   logFile: string,
 * }} deps
 */
function createMainWindowFactory({ config, log, escapeHtml, logFile }) {
  const { PARTITION_NAME, APP_URL, DEV_URL, PRELOAD_PATH, isDev, AUTO_DEVTOOLS } = config;

  /** @param {...unknown} args */
  const forwardLog = (...args) => {
    if (typeof args[0] === 'string' && typeof args[1] === 'string') {
      log(args[0], args[1], args[2]);
    }
  };

  return function openMainWindow() {
    return createMainWindow({
      partitionName: PARTITION_NAME,
      preloadPath: PRELOAD_PATH,
      isDev,
      devUrl: DEV_URL,
      appUrl: APP_URL,
      autoDevTools: AUTO_DEVTOOLS,
      log: forwardLog,
      escapeHtml,
      logFile,
    });
  };
}

module.exports = {
  createMainWindowFactory,
};
