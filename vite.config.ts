import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import path from 'node:path';
import { defineConfig, loadEnv } from 'vite';
import checker from 'vite-plugin-checker';

const DEFAULT_PROD_BACKEND_URL = 'https://aumo.onrender.com';
const DEFAULT_DEV_BACKEND_URL = 'http://localhost:5000';

const getAppVersion = (): string => {
  try {
    const pkgPath = path.resolve(process.cwd(), 'package.json');
    const raw = fs.readFileSync(pkgPath, 'utf-8');
    const pkg = JSON.parse(raw) as { version?: string };
    if (pkg.version) return String(pkg.version);
  } catch {
    // Abaikan jika gagal membaca package.json, gunakan fallback di bawah
  }
  return process.env.npm_package_version || '0.0.0';
};

const getBackendTarget = (env: Record<string, string>, isBuild: boolean): string => {
  const defaultTarget = isBuild ? DEFAULT_PROD_BACKEND_URL : DEFAULT_DEV_BACKEND_URL;
  const rawTarget = env.VITE_BACKEND_URL || process.env.VITE_BACKEND_URL || defaultTarget;

  let target = rawTarget.trim().replace(/\/+$/, '');

  if (
    !target.includes('localhost') &&
    !target.includes('127.0.0.1') &&
    target.startsWith('http://')
  ) {
    target = target.replace('http://', 'https://');
  }

  return target;
};

export default defineConfig(({ command, mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const isBuild = command === 'build' || mode === 'production';
  const backendTarget = getBackendTarget(env, isBuild);
  const appVersion = getAppVersion();

  return {
    base: './',
    plugins: [react(), checker({ typescript: true })],
    resolve: {
      tsconfigPaths: true,
    },
    define: {
      'process.env.VITE_BACKEND_URL': JSON.stringify(backendTarget),
      'import.meta.env.VITE_BACKEND_URL': JSON.stringify(backendTarget),
      'import.meta.env.VITE_APP_VERSION': JSON.stringify(appVersion),
    },
    build: {
      outDir: 'dist',
      chunkSizeWarningLimit: 5000,
      rolldownOptions: {
        checks: {
          bundlerTimings: false,
        },
        output: {},
      },
    },
    server: {
      port: 5173,
      strictPort: true,
      proxy: {
        '/api': {
          target: backendTarget,
          changeOrigin: true,
          secure: false,
        },
      },
    },
  };
});
