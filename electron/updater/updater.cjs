const { app, ipcMain } = require('electron');
const {
  isNewerVersion,
  fetchLatestElRelease,
  pickInstallerAsset,
  registerAppReleaseIpc,
} = require('./index.cjs');
const { promptAndInstallUpdate } = require('./updaterPrompt.cjs');

let isCheckingUpdate = false;

/** @param {{ manual?: boolean, isDev?: boolean }} [options={}] */
async function checkForUpdates(options = {}) {
  const { manual = false, isDev = !app.isPackaged } = options;

  if (!manual && isDev) return { status: 'skipped', message: 'Mode pengembangan.' };
  if (isCheckingUpdate) return { status: 'busy', message: 'Pengecekan pembaruan sedang berjalan.' };

  isCheckingUpdate = true;

  try {
    const currentVersion = app.getVersion();
    const latestElRelease = await fetchLatestElRelease();
    const latestTag = latestElRelease?.tag_name;

    if (!latestElRelease || !isNewerVersion(latestTag, currentVersion)) {
      return {
        status: 'up-to-date',
        currentVersion,
        latestVersion: latestTag || currentVersion,
        message: `Aplikasi sudah menggunakan versi terbaru (v${currentVersion}.EL).`,
      };
    }

    const exeAsset =
      /** @type {{ name?: string | null, browser_download_url?: string } | undefined} */ (
        pickInstallerAsset(latestElRelease.assets)
      );
    if (!exeAsset?.browser_download_url) {
      throw new Error(`Installer (.exe) tidak ditemukan pada rilis ${latestTag}.`);
    }

    return await promptAndInstallUpdate(latestTag, currentVersion, exeAsset);
  } catch (err) {
    const errorMessage = err instanceof Error ? err.message : String(err);
    console.error('[Updater] Update check failed:', errorMessage);
    return { status: 'error', message: errorMessage || 'Gagal memeriksa pembaruan.' };
  } finally {
    isCheckingUpdate = false;
  }
}

function checkForUpdatesInBackground(options = {}) {
  return checkForUpdates({ ...options, manual: false });
}

function registerUpdaterIpc() {
  ipcMain.removeHandler('updater:check-manual');
  ipcMain.handle('updater:check-manual', async () => checkForUpdates({ manual: true }));
}

module.exports = { checkForUpdates, checkForUpdatesInBackground, registerUpdaterIpc, registerAppReleaseIpc };
