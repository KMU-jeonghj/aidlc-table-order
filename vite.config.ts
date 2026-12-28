import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// 서버(src/server/index.ts)와 같은 PORT를 읽어야 개발 화면의 /api 요청이 그 서버로 간다.
const apiPort = process.env.PORT ?? '3000';

export default defineConfig({
  plugins: [react()],
  server: {
    host: '127.0.0.1',
    port: 5173,
    strictPort: true,
    proxy: {
      '/api': `http://127.0.0.1:${apiPort}`,
    },
  },
});
