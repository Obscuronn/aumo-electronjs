/**
 * Tampilkan halaman error yang terlihat (bukan layar putih kosong)
 * @param {import('electron').BrowserWindow} win
 * @param {string} info
 * @param {{ escapeHtml: (value: string) => string, logFile: string }} options
 */
function showLoadError(win, info, { escapeHtml, logFile }) {
  const html = `<!doctype html><html><head><meta charset="utf-8"><title>Aumo Finance</title></head>
<body style="margin:0;padding:24px;font:14px/1.6 ui-monospace,Consolas,monospace;background:#1c1917;color:#fafaf9">
<h2 style="margin:0 0 12px;color:#fca5a5">Aplikasi gagal dimuat</h2>
<pre style="white-space:pre-wrap;word-break:break-word">${escapeHtml(info)}</pre>
<p>Log lengkap: ${escapeHtml(logFile)}</p>
<p>Tekan Ctrl+R untuk muat ulang, F12 untuk DevTools.</p>
</body></html>`;
  win.loadURL('data:text/html;charset=utf-8,' + encodeURIComponent(html)).catch(() => {});
}

module.exports = { showLoadError };
