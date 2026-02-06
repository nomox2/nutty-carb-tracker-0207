import { defineConfig } from '@apps-in-toss/web-framework/config';

export default defineConfig({
  appName: 'carb-scanner',
  brand: {
    displayName: '탄수화물-스캐너', // 화면에 노출될 앱의 한글 이름으로 바꿔주세요.
    primaryColor: '#FACC15',
    icon: 'https://static.toss.im/appsintoss/17471/7862fa51-b247-4d65-9ce7-1cfac3c84566.png',
  },
  web: {
    host: 'localhost',
    port: 5173,
    commands: {
      dev: 'npx vite',
      build: 'npx vite build',
    },
  },
  permissions: [],
  outdir: 'dist',
});
