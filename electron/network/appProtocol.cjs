const { protocol } = require('electron');
const { createAppRequestHandler } = require('./appRequestHandler.cjs');

function registerAppScheme() {
  protocol.registerSchemesAsPrivileged([
    {
      scheme: 'app',
      privileges: {
        standard: true,
        secure: true,
        supportFetchAPI: true,
        corsEnabled: true,
        allowServiceWorkers: true,
      },
    },
  ]);
}

/**
 * @param {import('electron').Protocol} target
 * @param {string} label
 * @param {(request: Request) => Promise<Response>} handler
 * @param {(level: 'warn' | 'error' | 'info', ...args: unknown[]) => void} log
 */
async function registerOn(target, label, handler, log) {
  try {
    const alreadyHandled = await Promise.resolve(target.isProtocolHandled('app'));
    if (!alreadyHandled) target.handle('app', handler);
    log('info', `[app://] handler aktif di ${label}`);
  } catch (err) {
    log('error', `[app://] gagal mendaftarkan handler di ${label}:`, err instanceof Error ? err.stack : err);
  }
}

/** @param {import('electron').Session | undefined} targetSession */
async function registerAppProtocolHandler(targetSession, log = console.error) {
  const handler = createAppRequestHandler(log);
  if (targetSession) {
    await registerOn(targetSession.protocol, 'session partisi', handler, log);
  }
  await registerOn(protocol, 'session default', handler, log);
}

module.exports = { registerAppScheme, registerAppProtocolHandler };
