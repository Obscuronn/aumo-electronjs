const { showLoadError } = require('./loadErrorPage.cjs');
const { loadApp } = require('./loadApp.cjs');

/**
 * @param {import('electron').BrowserWindow} mainWindow
 * @param {{ isDev: boolean, devUrl: string, appUrl: string, log: (...args: unknown[]) => void, escapeHtml: (value: string) => string, logFile: string }} loadOpts
 */
function attachWebContentsListeners(mainWindow, loadOpts) {
  const wc = mainWindow.webContents;
  const { log, escapeHtml, logFile } = loadOpts;

  mainWindow.on('maximize', () => wc.send('window:maximized-change', true));
  mainWindow.on('unmaximize', () => wc.send('window:maximized-change', false));

  wc.on('did-fail-load', (_event, errorCode, errorDescription, validatedURL, isMainFrame) => {
    if (!isMainFrame || errorCode === -3 || validatedURL.startsWith('data:')) return;
    const info = `${errorDescription} (${errorCode})\nURL: ${validatedURL}`;
    log('error', '[did-fail-load]', info);
    showLoadError(mainWindow, info, { escapeHtml, logFile });
  });

  wc.on('render-process-gone', (_event, details) => log('error', '[render-process-gone]', details));
  wc.on('preload-error', (_event, errPath, err) => log('error', '[preload-error]', errPath, err));

  wc.on('console-message', (eventOrDetails, level, message, line, sourceId) => {
    const d =
      eventOrDetails && typeof eventOrDetails.message === 'string'
        ? eventOrDetails
        : { level, message, lineNumber: line, sourceId };
    const lvl = String(d.level);
    if (lvl === 'warning' || lvl === 'error' || lvl === '2' || lvl === '3') {
      log('renderer', `[${lvl}]`, d.message, `(${d.sourceId}:${d.lineNumber})`);
    }
  });

  wc.on('did-finish-load', () => {
    if (wc.getURL().startsWith('data:')) return;
    setTimeout(() => {
      wc.executeJavaScript('document.getElementById("root")?.childElementCount ?? -1')
        .then((count) => log(count > 0 ? 'info' : 'error', `[watchdog] #root=${count}`))
        .catch((err) => log('error', '[watchdog gagal]', err));
    }, 3000);
  });

  wc.on('before-input-event', (event, input) => {
    if (input.type !== 'keyDown') return;
    const key = String(input.key).toLowerCase();
    const ctrl = input.control || input.meta;
    if (key === 'f12' || (ctrl && input.shift && key === 'i')) {
      wc.toggleDevTools();
      event.preventDefault();
    } else if (key === 'f5' || (ctrl && key === 'r')) {
      loadApp(mainWindow, loadOpts);
      event.preventDefault();
    }
  });
}

module.exports = { attachWebContentsListeners };
