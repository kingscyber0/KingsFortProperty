import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
export default defineConfig({plugins:[react()],root:'src/renderer',server:{host:'0.0.0.0',port:5173,proxy:{'^/api/':{target:'http://127.0.0.1:4310',changeOrigin:true,configure(proxy){proxy.on('proxyReq',proxyReq=>proxyReq.setHeader('origin','http://127.0.0.1:5173'));}}}},build:{outDir:'../../dist/renderer',emptyOutDir:true}});
