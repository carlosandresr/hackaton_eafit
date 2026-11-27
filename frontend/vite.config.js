const { defineConfig } = require('vite');

module.exports = defineConfig({
  base: './',
  server: {
    host: '127.0.0.1'
  },
  preview: {
    host: '127.0.0.1'
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true
  }
});
