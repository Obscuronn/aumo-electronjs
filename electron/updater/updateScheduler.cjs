const { checkForUpdatesInBackground } = require('./updater.cjs');

const INITIAL_CHECK_DELAY_MS = 5000;
const UPDATE_INTERVAL_MS = 4 * 60 * 60 * 1000;

/**
 * @param {{ isDev: boolean }} options
 */
function scheduleBackgroundUpdates({ isDev }) {
  setTimeout(() => {
    checkForUpdatesInBackground({ isDev });
  }, INITIAL_CHECK_DELAY_MS);

  setInterval(() => {
    checkForUpdatesInBackground({ isDev });
  }, UPDATE_INTERVAL_MS);
}

module.exports = {
  scheduleBackgroundUpdates,
};
