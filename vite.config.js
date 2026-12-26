import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';

export default defineConfig(({ mode }) => {
  // Only used to find the local API for the dev proxy; nothing is exposed.
  const port = loadEnv(mode, process.cwd(), 'PORT').PORT || 5000;
  const proxy = { '/api': `http://localhost:${port}` };

  return {
    plugins: [react()],
    server: { port: 3000, proxy },
    preview: { port: 3000, proxy },
    // Same folder create-react-app used, so existing hosting settings keep working.
    build: { outDir: 'build' },
    test: {
      maxWorkers: 2,
      restoreMocks: true,
      projects: [
        { extends: true, test: { name: 'server', environment: 'node', include: ['tests/server/**/*.test.js'] } },
        {
          extends: true,
          test: {
            name: 'client',
            environment: 'jsdom',
            include: ['tests/client/**/*.test.jsx'],
            setupFiles: ['tests/client/setup.js'],
            testTimeout: 20_000,
          },
        },
      ],
    },
  };
});
