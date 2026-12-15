electron/
|-- main.cjs # Entry point utama Electron
|-- preload.cjs # ContextBridge (window.electronAuth, app info, updater)
|-- electron.d.ts # Deklarasi tipe TypeScript untuk window.*
|
|-- core/ # Konfigurasi inti, logging, lifecycle, & error handling
| |-- config.cjs
| |-- errorHandlers.cjs
| |-- lifecycle.cjs
| `-- logger.cjs
|
|-- ipc/                      # Semua pendaftaran ipcMain.handle per domain
|   |-- index.cjs             # Entry registerAllIpcHandlers({ config, log })
|   |-- appIpc.cjs            # app:get-version, info aplikasi
|   `-- authIpc.cjs # auth:getToken, auth:setToken, auth:clearToken (safeStorage)
|
|-- network/ # Custom protocol & session Electron
| |-- protocol.cjs # Registrasi skema app://
| `-- session.cjs           # Konfigurasi partition & session
|
|-- window/                   # Pembuatan & manajemen BrowserWindow
|   `-- window.cjs
|
|-- squirrel/ # Installer & lifecycle Windows Squirrel
| |-- setupWizard.cjs
| |-- squirrel.cjs
| |-- squirrelCli.cjs
| `-- squirrelEvents.cjs
|
`-- updater/ # Auto-updater modul
|-- config.cjs
|-- downloader.cjs
|-- githubRelease.cjs
|-- index.cjs
|-- ipc.cjs
|-- restartRunner.cjs
`-- version.cjs
