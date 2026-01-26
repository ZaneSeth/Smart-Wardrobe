import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { dirname } from 'node:path';
import { reactRouter } from '@react-router/dev/vite';
import { reactRouterHonoServer } from 'react-router-hono-server/dev';
import { defineConfig, loadEnv } from 'vite';
import babel from 'vite-plugin-babel';
import tsconfigPaths from 'vite-tsconfig-paths';
import { addRenderIds } from './plugins/addRenderIds';
import { aliases } from './plugins/aliases';
import consoleToParent from './plugins/console-to-parent';
import { layoutWrapperPlugin } from './plugins/layouts';
import { loadFontsFromTailwindSource } from './plugins/loadFontsFromTailwindSource';
import { nextPublicProcessEnv } from './plugins/nextPublicProcessEnv';
import { restart } from './plugins/restart';
import { restartEnvFileChange } from './plugins/restartEnvFileChange';

// ES 模块中获取 __dirname
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

export default defineConfig(({ mode }) => {
  // 加载环境变量到 process.env（SSR 服务端需要）
  // 加载所有变量（不指定前缀）
  const env = loadEnv(mode, __dirname, '');
  
  // 显式加载 NEXT_PUBLIC_ 前缀的变量（用于服务器端 API 路由）
  const nextPublicEnv = loadEnv(mode, __dirname, 'NEXT_PUBLIC_');
  
  // 将所有变量注入到 process.env
  Object.keys(env).forEach(key => {
    if (process.env[key] === undefined) {
      process.env[key] = env[key];
    }
  });
  
  // 确保 NEXT_PUBLIC_ 前缀的变量也被加载
  Object.keys(nextPublicEnv).forEach(key => {
    if (process.env[key] === undefined) {
      process.env[key] = nextPublicEnv[key];
    }
  });
  
  // 调试：检查 env 对象中的关键变量
  // 注意：NEXT_PUBLIC_ 前缀的变量在 nextPublicEnv 中，不在 env 中
  const weatherKey = nextPublicEnv.NEXT_PUBLIC_OPENWEATHER_API_KEY || env.NEXT_PUBLIC_OPENWEATHER_API_KEY || process.env.NEXT_PUBLIC_OPENWEATHER_API_KEY;
  console.log('🔍 Debug - Key env vars:', {
    'VITE_AUTH_SECRET': env.VITE_AUTH_SECRET ? `✅ (${env.VITE_AUTH_SECRET.substring(0, 20)}...)` : '❌',
    'NEXT_PUBLIC_OPENWEATHER_API_KEY (final)': weatherKey ? `✅ (${weatherKey.substring(0, 4)}...)` : '❌',
    'REPLICATE_API_TOKEN': env.REPLICATE_API_TOKEN ? `✅ (${env.REPLICATE_API_TOKEN.substring(0, 8)}...)` : '❌',
    'GPTSAPI_API_KEY': env.GPTSAPI_API_KEY ? `✅ (${env.GPTSAPI_API_KEY.substring(0, 8)}...)` : '❌',
    'AUTHORIZATION__BEARER_OPENAI_API_KEY': env.AUTHORIZATION__BEARER_OPENAI_API_KEY ? `✅ (${env.AUTHORIZATION__BEARER_OPENAI_API_KEY.substring(0, 8)}...)` : '⚠️ (可选)',
    'VITE_AUTH_URL': env.VITE_AUTH_URL || '❌',
    'AUTH_SECRET': env.AUTH_SECRET ? `✅ (${env.AUTH_SECRET.substring(0, 20)}...)` : '❌',
    'AUTH_URL': env.AUTH_URL || '❌',
  });
  
  // 映射 VITE_AUTH_* 到 AUTH_*（用于 @hono/auth-js）
  if (env.VITE_AUTH_SECRET && !process.env.AUTH_SECRET) {
    process.env.AUTH_SECRET = env.VITE_AUTH_SECRET;
    console.log('✅ Mapped VITE_AUTH_SECRET → AUTH_SECRET');
  }
  if (env.VITE_AUTH_URL && !process.env.AUTH_URL) {
    process.env.AUTH_URL = env.VITE_AUTH_URL;
    console.log('✅ Mapped VITE_AUTH_URL → AUTH_URL');
  }
  
  // 调试：打印最终的 process.env 状态
  console.log('🔧 Final process.env:', {
    'Total loaded': Object.keys(env).length,
    'Supabase URL': process.env.NEXT_PUBLIC_SUPABASE_URL ? '✅' : '❌',
    'AUTH_SECRET': process.env.AUTH_SECRET ? `✅ (${process.env.AUTH_SECRET.substring(0, 20)}...)` : '❌',
    'AUTH_URL': process.env.AUTH_URL || '❌',
    'REPLICATE_API_TOKEN': process.env.REPLICATE_API_TOKEN ? '✅' : '❌',
    'GPTSAPI_API_KEY': process.env.GPTSAPI_API_KEY ? '✅' : '❌',
    'NEXT_PUBLIC_OPENWEATHER_API_KEY': process.env.NEXT_PUBLIC_OPENWEATHER_API_KEY ? '✅' : '❌',
  });

  return {
  // Keep them available via import.meta.env.NEXT_PUBLIC_*
  envPrefix: 'NEXT_PUBLIC_',
  optimizeDeps: {
    // Explicitly include fast-glob, since it gets dynamically imported and we
    // don't want that to cause a re-bundle.
    include: ['fast-glob', 'lucide-react'],
    exclude: [
      '@hono/auth-js/react',
      '@hono/auth-js',
      '@auth/core',
      '@hono/auth-js',
      'hono/context-storage',
      '@auth/core/errors',
      'fsevents',
      'lightningcss',
    ],
  },
  logLevel: 'info',
  plugins: [
    nextPublicProcessEnv(),
    restartEnvFileChange(),
    reactRouterHonoServer({
      serverEntryPoint: './__create/index.ts',
      runtime: 'node',
    }),
    babel({
      include: ['src/**/*.{js,jsx,ts,tsx}'], // or RegExp: /src\/.*\.[tj]sx?$/
      exclude: /node_modules/, // skip everything else
      babelConfig: {
        babelrc: false, // don’t merge other Babel files
        configFile: false,
        plugins: ['styled-jsx/babel'],
      },
    }),
    restart({
      restart: [
        'src/**/page.jsx',
        'src/**/page.tsx',
        'src/**/layout.jsx',
        'src/**/layout.tsx',
        'src/**/route.js',
        'src/**/route.ts',
      ],
    }),
    consoleToParent(),
    loadFontsFromTailwindSource(),
    addRenderIds(),
    reactRouter(),
    tsconfigPaths(),
    aliases(),
    layoutWrapperPlugin(),
  ],
  resolve: {
    alias: {
      lodash: 'lodash-es',
      'npm:stripe': 'stripe',
      stripe: path.resolve(__dirname, './src/__create/stripe'),
      '@auth/create/react': '@hono/auth-js/react',
      '@auth/create': path.resolve(__dirname, './src/__create/@auth/create'),
      '@': path.resolve(__dirname, 'src'),
    },
    dedupe: ['react', 'react-dom'],
  },
  clearScreen: false,
  server: {
    allowedHosts: true,
    host: '0.0.0.0',
    port: 4000,
    hmr: {
      overlay: false,
    },
    warmup: {
      // 排除 api 目录，避免对使用 Node 模块（如 sharp）的服务端 route 做 client 预转换
      clientFiles: [
        './src/app/root.tsx',
        './src/app/routes.ts',
        './src/app/layout.jsx',
        './src/app/global.css',
        './src/app/**/page.jsx',
        './src/app/**/page.tsx',
        './src/app/**/layout.jsx',
        './src/app/**/layout.tsx',
      ],
    },
  },
};
});
