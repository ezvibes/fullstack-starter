import { fileURLToPath, URL } from 'node:url';
import { defineConfig, loadEnv } from 'vite';
import vue from '@vitejs/plugin-vue';
import vuetify from 'vite-plugin-vuetify';
const root = fileURLToPath(new URL('../../', import.meta.url));
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, root, '');
  const target = 'http://localhost:' + (env.API_PORT || '3001');
  return {
    envDir: root, plugins: [vue(), vuetify({ autoImport: true })],
    server: { port: 5173, strictPort: true, proxy: { '/api': target, '/health': target, '/docs': target } },
  };
});
