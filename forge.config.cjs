const path = require('path');
const { FusesPlugin } = require('@electron-forge/plugin-fuses');
const { FuseV1Options, FuseVersion } = require('@electron/fuses');

const isLinux = process.platform === 'linux';

const makers = [
  {
    name: '@electron-forge/maker-squirrel',
    config: {
      name: 'aumo_finance',
      description: 'Aumo Finance Electronjs application',
      author: 'rdmmoonlight',
      // Aktifkan jika ./assets/icon.ico sudah ada di repository:
      // setupIcon: path.resolve(__dirname, 'assets/icon.ico'),
    },
  },
  {
    name: '@electron-forge/maker-zip',
    platforms: ['darwin', 'win32', 'linux'],
  },
];

// Aktifkan maker .deb dan .rpm hanya saat berjalan di Linux
if (isLinux) {
  makers.push(
    {
      name: '@electron-forge/maker-deb',
      config: {
        name: 'aumo_finance',
        description: 'Aumo Finance Electronjs application',
        author: 'rdmmoonlight',
      },
    },
    {
      name: '@electron-forge/maker-rpm',
      config: {
        name: 'aumo_finance',
        description: 'Aumo Finance Electronjs application',
        author: 'rdmmoonlight',
      },
    }
  );
}

module.exports = {
  packagerConfig: {
    asar: true,
    productName: 'Aumo Finance',
    icon: path.resolve(__dirname, 'assets/icon'),
    ignore: [
      /^\/src($|\/)/,
      /^\/public($|\/)/,
      /^\/\.github($|\/)/,
      /^\/\.vscode($|\/)/,
      /^\/out($|\/)/,
      /^\/release($|\/)/,
      /^\/tsconfig.*\.json$/,
      /^\/vite\.config\..*$/,
      /^\/openapi-config\.ts$/,
      /^\/pnpm-lock\.yaml$/,
      /^\/\.env.*$/,
    ],
  },
  rebuildConfig: {},
  makers,
  publishers: [
    {
      name: '@electron-forge/publisher-github',
      config: {
        repository: {
          owner: 'rdmmoonlight',
          name: 'electronjs', // Ganti dengan nama repository GitHub Anda
        },
        prerelease: false,
        draft: true, // Disarankan true agar bisa dicek dulu sebelum dipublikasikan
      },
    },
  ],
  plugins: [
    {
      name: '@electron-forge/plugin-auto-unpack-natives',
      config: {},
    },
    new FusesPlugin({
      version: FuseVersion.V1,
      [FuseV1Options.RunAsNode]: false,
      [FuseV1Options.EnableCookieEncryption]: true,
      [FuseV1Options.EnableNodeOptionsEnvironmentVariable]: false,
      [FuseV1Options.EnableNodeCliInspectArguments]: false,
      [FuseV1Options.EnableEmbeddedAsarIntegrityValidation]: true,
      [FuseV1Options.OnlyLoadAppFromAsar]: true,
    }),
  ],
};
