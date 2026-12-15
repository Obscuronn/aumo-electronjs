const fs = require('node:fs');
const path = require('node:path');
const { ipcMain, safeStorage } = require('electron');

const TOKEN_FILE_NAME = 'auth-token.enc';
let handlersRegistered = false;

/**
 * @param {string} userDataDir
 */
function getTokenFilePath(userDataDir) {
  return path.join(userDataDir, TOKEN_FILE_NAME);
}

/**
 * @param {string} tokenFilePath
 * @param {(level: string, message: string) => void} [log]
 */
function readStoredToken(tokenFilePath, log) {
  try {
    if (!fs.existsSync(tokenFilePath)) {
      return null;
    }

    const rawBuffer = fs.readFileSync(tokenFilePath);
    if (!rawBuffer || rawBuffer.length === 0) {
      return null;
    }

    if (safeStorage.isEncryptionAvailable()) {
      return safeStorage.decryptString(rawBuffer);
    }

    return rawBuffer.toString('utf8');
  } catch (err) {
    log?.('warn', `Gagal membaca token auth: ${err instanceof Error ? err.message : String(err)}`);
    return null;
  }
}

/**
 * @param {string} tokenFilePath
 * @param {unknown} token
 * @param {(level: string, message: string) => void} [log]
 */
function writeStoredToken(tokenFilePath, token, log) {
  const normalized = typeof token === 'string' ? token.trim() : '';
  if (!normalized) {
    removeStoredToken(tokenFilePath, log);
    return;
  }

  fs.mkdirSync(path.dirname(tokenFilePath), { recursive: true });
  const payload = safeStorage.isEncryptionAvailable()
    ? safeStorage.encryptString(normalized)
    : Buffer.from(normalized, 'utf8');

  fs.writeFileSync(tokenFilePath, payload);
}

/**
 * @param {string} tokenFilePath
 * @param {(level: string, message: string) => void} [log]
 */
function removeStoredToken(tokenFilePath, log) {
  try {
    if (fs.existsSync(tokenFilePath)) {
      fs.unlinkSync(tokenFilePath);
    }
  } catch (err) {
    log?.(
      'warn',
      `Gagal menghapus token auth: ${err instanceof Error ? err.message : String(err)}`
    );
  }
}

/**
 * @param {{ userDataDir: string, log?: (level: string, message: string) => void }} options
 */
function registerAuthIpcHandlers({ userDataDir, log }) {
  if (handlersRegistered) {
    return;
  }
  handlersRegistered = true;

  const tokenFilePath = getTokenFilePath(userDataDir);

  ipcMain.handle('auth:getToken', () => readStoredToken(tokenFilePath, log));

  ipcMain.handle('auth:setToken', (_event, token) => {
    writeStoredToken(tokenFilePath, token, log);
  });

  ipcMain.handle('auth:clearToken', () => {
    removeStoredToken(tokenFilePath, log);
  });
}

module.exports = { registerAuthIpcHandlers };
