import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '');

  // S3 배포 경로 설정: 버킷명/사용자계정명/배포폴더명
  // 예: idev-tenant-storage/skydbdbgmail/test1 -> base: /skydbdbgmail/test1/
  const basePath = env.VITE_BASE_PATH || '';
  const base = basePath ? `/${basePath}/`.replace(/\/+/g, '/') : '/';

  return {
    base,
    server: {
      port: 3000,
      host: '0.0.0.0',
    },
    plugins: [react()],
    define: {
      'process.env.API_KEY': JSON.stringify(env.GEMINI_API_KEY),
      'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY)
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      }
    }
  };
});
