import { defineConfig } from '@apps-in-toss/web-framework/config';

export default defineConfig({
  appName: 'goldzzac',
  brand: {
    displayName: '금짹이와 금 모으기',
    primaryColor: '#FFD700',
    icon: 'https://static.toss.im/icons/png/4x/icon-toss-logo.png',
  },
  permissions: [],
  web: {
    host: 'localhost',
    port: 5173,
    commands: {
      dev: 'vite',
      build: 'vite build',
    },
  },
  webViewProps: {
    type: 'game',
    bounces: false,
    pullToRefreshEnabled: false,
    overScrollMode: 'never',
    allowsBackForwardNavigationGestures: false,
  },
  outdir: 'dist',
});
