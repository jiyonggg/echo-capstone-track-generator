/// <reference types="vitest" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// GitHub Pages 프로젝트 사이트 경로 (https://<user>.github.io/<repo>/).
const GH_PAGES_BASE = '/echo-capstone-track-generator/';

export default defineConfig(({ command }) => ({
  base: command === 'build' ? GH_PAGES_BASE : '/',
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
  },
}));
