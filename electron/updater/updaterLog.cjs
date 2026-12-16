const fs = require('fs');
const path = require('path');

/**
 * @param {string} logPath
 * @param {string} message
 */
function appendUpdaterLog(logPath, message) {
  try {
    fs.mkdirSync(path.dirname(logPath), { recursive: true });
    fs.appendFileSync(logPath, `[${new Date().toISOString()}] ${message}\r\n`, 'utf8');
  } catch (err) {
    console.error(
      '[Updater] Failed to write updater log:',
      err instanceof Error ? err.message : String(err)
    );
  }
}

module.exports = {
  appendUpdaterLog,
};
