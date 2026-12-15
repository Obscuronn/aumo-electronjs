const { showLoadError } = require('./loadErrorPage.cjs');

/**
 * @param {import('electron').BrowserWindow} win
 * @param {{ isDev: boolean, devUrl: string, appUrl: string, log: (...args: any[]) => void, escapeHtml: (value: string) => string, logFile: string }} options
 */
function loadApp(win, { isDev, devUrl, appUrl, log, escapeHtml, logFile }) {
  const target = isDev ? devUrl : appUrl;
  log('info', '[loadApp]', target);
  // Bila handler 'app://' tidak terdaftar, Electron hanya menolak promise loadURL
  // (ERR_FAILED) tanpa memicu 'did-fail-load'. Karena itu penolakan ditangani di sini juga.
  return win.loadURL(target).catch((err) => {
    if (err && (err.code === 'ERR_ABORTED' || err.errno === -3)) return;
    log('error', '[loadURL gagal]', err);
    showLoadError(win, `${err && err.message ? err.message : err}\nURL: ${target}`, {
      escapeHtml,
      logFile,
    });
  });
}

module.exports = { loadApp };
