const path = require('path');
const fs = require('fs');
const { MIME_TYPES, resolveDistDir, textResponse } = require('./appProtocolConfig.cjs');

/** @param {string} distDir @param {string} relativePath */
function resolveTargetFile(distDir, relativePath) {
  const candidatePath = path.resolve(distDir, relativePath);
  const isInsideDist =
    candidatePath.startsWith(distDir + path.sep) || candidatePath === distDir;
  if (!isInsideDist) return { forbidden: true, targetPath: '' };

  let targetPath = candidatePath;
  if (fs.existsSync(targetPath) && fs.statSync(targetPath).isDirectory()) {
    targetPath = path.join(targetPath, 'index.html');
  }
  if (!fs.existsSync(targetPath)) {
    const hasAssetExtension = Boolean(path.extname(relativePath)) && relativePath !== 'index.html';
    if (hasAssetExtension) return { forbidden: false, notFound: true, targetPath };
    targetPath = path.join(distDir, 'index.html');
  }
  return { forbidden: false, notFound: false, targetPath };
}

/** @param {(level: 'warn' | 'error' | 'info', ...args: unknown[]) => void} log */
function createAppRequestHandler(log) {
  const distDir = resolveDistDir();

  /** @param {Request} request */
  return async function handleAppRequest(request) {
    try {
      const url = new URL(request.url);
      const relativePath = decodeURIComponent(url.pathname).replace(/^\/+/, '') || 'index.html';
      const resolved = resolveTargetFile(distDir, relativePath);

      if (resolved.forbidden) {
        log('warn', '[app://] 403 di luar dist:', request.url);
        return textResponse(403, 'Forbidden');
      }
      if (resolved.notFound) {
        log('warn', '[app://] 404 aset tidak ada:', request.url, '->', resolved.targetPath);
        return textResponse(404, 'Not Found');
      }
      if (!fs.existsSync(resolved.targetPath)) {
        log('error', '[app://] index.html tidak ditemukan di', resolved.targetPath);
        return textResponse(500, `index.html not found at ${resolved.targetPath}`);
      }

      const ext = path.extname(resolved.targetPath).toLowerCase();
      const data = await fs.promises.readFile(resolved.targetPath);
      return new Response(data, {
        status: 200,
        headers: { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' },
      });
    } catch (err) {
      log('error', '[app://] handler gagal:', request.url, err instanceof Error ? err.stack : err);
      return textResponse(500, `Internal error: ${err instanceof Error ? err.message : String(err)}`);
    }
  };
}

module.exports = { createAppRequestHandler };
