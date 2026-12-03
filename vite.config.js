import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { resolve } from 'path';

export default defineConfig({
  base: '/cs300-Assa5/',
  plugins: [react()],
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        about: resolve(__dirname, 'about.html'),
        top: resolve(__dirname, 'top.html'),
      },
    },
  },
  test: {
    environment: "jsdom",
    setupFiles: "./src/test-setup.js"
  }
});