const { BrowserWindow, nativeTheme } = require('electron');
const { registerWindowIpcHandlers } = require('./windowIpc.cjs');
const { attachWebContentsListeners } = require('./webContentsListeners.cjs');
const { loadApp } = require('./loadApp.cjs');

/**
 * @param {{ partitionName: string, preloadPath: string, isDev: boolean, devUrl: string, appUrl: string, autoDevTools: boolean, log: (...args: unknown[]) => void, escapeHtml: (value: string) => string, logFile: string }} options
 */
function createMainWindow({
  partitionName,
  preloadPath,
  isDev,
  devUrl,
  appUrl,
  autoDevTools,
  log,
  escapeHtml,
  logFile,
}) {
  const mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 960,
    minHeight: 600,
    frame: false,
    titleBarStyle: 'hidden',
    autoHideMenuBar: true,
    backgroundColor: nativeTheme.shouldUseDarkColors ? '#09090b' : '#ffffff',
    webPreferences: {
      preload: preloadPath,
      contextIsolation: true,
      nodeIntegration: false,
      partition: partitionName,
    },
  });

  const loadOpts = { isDev, devUrl, appUrl, log, escapeHtml, logFile };
  attachWebContentsListeners(mainWindow, loadOpts);

  if (autoDevTools) {
    mainWindow.webContents.openDevTools({ mode: 'detach' });
  }

  loadApp(mainWindow, loadOpts);
  return mainWindow;
}

module.exports = { registerWindowIpcHandlers, createMainWindow };
