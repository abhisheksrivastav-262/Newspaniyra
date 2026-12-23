import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig, loadEnv} from 'vite';
import { createNewsHandler } from './server/newsApi';

export default defineConfig(({mode}) => {
  const newsHandler=createNewsHandler({...loadEnv(mode,process.cwd(),''),...process.env});
  const newsMiddleware=(req:any,res:any,next:()=>void)=>{
    if ((req.url || '').split('?')[0]==='/api/news') { void newsHandler(req,res); return; }
    next();
  };
  return {
    plugins: [react(), tailwindcss(), {
      name:'news-api',
      configureServer(server) { server.middlewares.use(newsMiddleware); },
      configurePreviewServer(server) { server.middlewares.use(newsMiddleware); }
    }],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modifyâfile watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
