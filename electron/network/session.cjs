const { URL } = require('node:url');

/**
 * Mengonfigurasi header respons pada session Electron secara aman.
 *
 * @param {import('electron').Session} customSession
 * @param {{ apiOrigin: string, appOrigin?: string }} options
 */
function configureSessionHeaders(customSession, { apiOrigin, appOrigin }) {
  if (!customSession || !customSession.webRequest) {
    throw new Error('customSession dengan webRequest yang valid wajib diberikan.');
  }

  const expectedApiOrigin = new URL(apiOrigin).origin;
  const appUrl = appOrigin ? new URL(appOrigin) : null;
  const normalizedAppOrigin = appUrl ? `${appUrl.protocol}//${appUrl.host}` : null;

  customSession.webRequest.onHeadersReceived((details, callback) => {
    const responseHeaders = { ...details.responseHeaders };

    let requestUrl;
    try {
      requestUrl = new URL(details.url);
    } catch {
      callback({ responseHeaders });
      return;
    }

    if (requestUrl.origin === expectedApiOrigin) {
      const allowOriginKeys = Object.keys(responseHeaders).filter(
        (k) => k.toLowerCase() === 'access-control-allow-origin'
      );
      const hasAllowCreds = Object.keys(responseHeaders).some(
        (k) => k.toLowerCase() === 'access-control-allow-credentials'
      );

      const existingAllowOrigin =
        allowOriginKeys.length > 0 ? responseHeaders[allowOriginKeys[0]]?.[0] : undefined;

      // Hindari menggabungkan wildcard '*' dengan kredensial
      if (!existingAllowOrigin && normalizedAppOrigin) {
        responseHeaders['Access-Control-Allow-Origin'] = [normalizedAppOrigin];
        if (!hasAllowCreds) {
          responseHeaders['Access-Control-Allow-Credentials'] = ['true'];
        }
      } else if (existingAllowOrigin && existingAllowOrigin !== '*' && !hasAllowCreds) {
        responseHeaders['Access-Control-Allow-Credentials'] = ['true'];
      }
    }

    callback({ responseHeaders });
  });
}

module.exports = {
  configureSessionHeaders,
};
