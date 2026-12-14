const { parseCalVer, isNewerVersion } = require('./version.cjs');
const { fetchLatestElRelease, pickInstallerAsset } = require('./githubRelease.cjs');
const { downloadFile } = require('./downloader.cjs');
const { launchInstallerAndRestart } = require('./restartRunner.cjs');
const { registerAppReleaseIpc } = require('./ipc.cjs');

module.exports = {
  parseCalVer,
  isNewerVersion,
  fetchLatestElRelease,
  pickInstallerAsset,
  downloadFile,
  launchInstallerAndRestart,
  registerAppReleaseIpc,
};
