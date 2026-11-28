const { defineConfig } = require('vite');

module.exports = defineConfig({
  base: './',
  server: {
    host: '127.0.0.1',
    proxy: {
      '/fuentes': {
        target: 'http://127.0.0.1:3001',
        changeOrigin: true
      }
    }
  },
  preview: {
    host: '127.0.0.1'
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true
  }
});
