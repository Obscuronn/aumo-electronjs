const { app, dialog, BrowserWindow } = require('electron');
const fs = require('fs');
const path = require('path');
const { downloadFile, launchInstallerAndRestart } = require('./index.cjs');

/**
 * @param {string} latestTag
 * @param {string} currentVersion
 * @param {{ name?: string | null, browser_download_url?: string }} exeAsset
 */
async function promptAndInstallUpdate(latestTag, currentVersion, exeAsset) {
  const safeFileName = path.basename(exeAsset.name || 'Aumo-Finance-Setup.exe');
  const tempInstallerPath = path.join(app.getPath('temp'), safeFileName);

  const downloadUrl = exeAsset.browser_download_url;
  if (!downloadUrl) {
    throw new Error('URL installer yang diunduh tidak tersedia.');
  }

  await downloadFile(downloadUrl, tempInstallerPath);

  const stat = fs.statSync(tempInstallerPath);
  if (!stat.isFile() || stat.size <= 0) {
    throw new Error('File installer yang diunduh kosong atau tidak valid.');
  }

  const parentWindow = BrowserWindow.getFocusedWindow();
  /** @type {import('electron').MessageBoxOptions} */
  const dialogOptions = {
    type: 'info',
    title: 'Pembaruan Tersedia',
    message: `Aumo Finance versi ${latestTag} sudah siap dipasang.`,
    detail: `Versi saat ini: v${currentVersion}.EL\nAplikasi akan menutup, memasang pembaruan, lalu membuka kembali secara otomatis.`,
    buttons: ['Install, Lalu Restart Sekarang', 'Nanti Saja'],
    defaultId: 0,
    cancelId: 1,
  };

  const { response: buttonIndex } = parentWindow
    ? await dialog.showMessageBox(parentWindow, dialogOptions)
    : await dialog.showMessageBox(dialogOptions);

  if (buttonIndex === 0) {
    launchInstallerAndRestart(tempInstallerPath);
    return {
      status: 'installing',
      version: latestTag,
      message: `Memasang pembaruan ${latestTag}...`,
    };
  }

  return { status: 'postponed', version: latestTag, message: `Pembaruan ${latestTag} ditunda.` };
}

module.exports = { promptAndInstallUpdate };
