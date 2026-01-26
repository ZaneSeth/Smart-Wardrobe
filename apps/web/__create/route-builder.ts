import { readdir, stat } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { Hono } from 'hono';
import type { Handler } from 'hono/types';
import updatedFetch from '../src/__create/fetch';

const API_BASENAME = '/api';
const api = new Hono();

// Get current directory
const __dirname = join(fileURLToPath(new URL('.', import.meta.url)), '../src/app/api');
console.log('🔧 route-builder.ts 加载，__dirname =', __dirname);
if (globalThis.fetch) {
  globalThis.fetch = updatedFetch;
}

// Recursively find all route.js files
async function findRouteFiles(dir: string): Promise<string[]> {
  const files = await readdir(dir);
  let routes: string[] = [];

  for (const file of files) {
    try {
      const filePath = join(dir, file);
      const statResult = await stat(filePath);

      if (statResult.isDirectory()) {
        routes = routes.concat(await findRouteFiles(filePath));
      } else if (file === 'route.js') {
        // Handle root route.js specially
        if (filePath === join(__dirname, 'route.js')) {
          routes.unshift(filePath); // Add to beginning of array
        } else {
          routes.push(filePath);
        }
      }
    } catch (error) {
      if (filePath.includes('test-rpc')) {
        console.error(`❌ Error reading test-rpc file ${file}:`, error);
      } else {
        console.error(`Error reading file ${file}:`, error);
      }
    }
  }

  return routes;
}

// Helper function to transform file path to Hono route path
function getHonoPath(routeFile: string): { name: string; pattern: string }[] {
  // 统一路径分隔符（Windows 使用 \，需要转换为 /）
  const normalizedDir = __dirname.replace(/\\/g, '/');
  const normalizedFile = routeFile.replace(/\\/g, '/');
  const relativePath = normalizedFile.replace(normalizedDir, '');
  const parts = relativePath.split('/').filter(Boolean);
  const routeParts = parts.slice(0, -1); // Remove 'route.js'
  if (routeParts.length === 0) {
    return [{ name: 'root', pattern: '' }];
  }
  const transformedParts = routeParts.map((segment) => {
    const match = segment.match(/^\[(\.{3})?([^\]]+)\]$/);
    if (match) {
      const [_, dots, param] = match;
      return dots === '...'
        ? { name: param, pattern: `:${param}{.+}` }
        : { name: param, pattern: `:${param}` };
    }
    return { name: segment, pattern: segment };
  });
  return transformedParts;
}

// Import and register all routes
async function registerRoutes() {
  console.log('🚀 开始扫描路由文件...');
  console.log('📂 扫描目录:', __dirname);
  
  const routeFiles = (
    await findRouteFiles(__dirname).catch((error) => {
      console.error('❌ Error finding route files:', error);
      return [];
    })
  )
    .slice()
    .sort((a, b) => {
      return b.length - a.length;
    });

  // Clear existing routes
  api.routes = [];

  // 调试：打印扫描到的路由文件（始终打印，不依赖 DEV）
  console.log(`📋 总共扫描到 ${routeFiles.length} 个路由文件`);
  const testRpcRoutes = routeFiles.filter(f => f.includes('test-rpc'));
  if (testRpcRoutes.length > 0) {
    console.log('✅ 扫描到 test-rpc 路由文件:', testRpcRoutes);
  } else {
    console.log('❌ 未扫描到 test-rpc 路由文件');
    // 列出所有扫描到的路由文件（前20个）用于调试
    const sampleRoutes = routeFiles.slice(0, 20).map(f => {
      const relative = f.replace(__dirname, '').replace(/\\/g, '/');
      return relative;
    });
    console.log('📝 扫描到的路由文件示例（前20个）:');
    sampleRoutes.forEach(r => console.log('   -', r));
    
    // 检查 test-rpc 目录是否存在
    const testRpcPath = join(__dirname, 'test-rpc', 'route.js');
    console.log('🔍 检查 test-rpc 路径:', testRpcPath);
  }

  for (const routeFile of routeFiles) {
    // 特别关注 test-rpc 路由
    const isTestRpc = routeFile.includes('test-rpc');
    if (isTestRpc) {
      console.log('🔍 准备导入 test-rpc 路由:', routeFile);
    }
    
    try {
      // 将 Windows 路径转换为 file:// URL 格式（Vite 需要）
      const routeFileUrl = pathToFileURL(routeFile).href;
      if (isTestRpc) {
        console.log('🔗 转换后的 URL:', routeFileUrl);
      }
      const route = await import(/* @vite-ignore */ `${routeFileUrl}?update=${Date.now()}`);
      if (isTestRpc) {
        console.log('✅ test-rpc 路由导入成功');
      }

      const methods = ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'];
      for (const method of methods) {
        try {
          if (route[method]) {
            const parts = getHonoPath(routeFile);
            const honoPath = `/${parts.map(({ pattern }) => pattern).join('/')}`;
            // 调试：打印注册的路由
            if (routeFile.includes('test-rpc')) {
              console.log(`✅ 成功注册路由: ${method} ${honoPath}`);
              console.log(`   文件路径: ${routeFile.replace(__dirname, '')}`);
              console.log(`   解析后的部分:`, parts);
            }
            const handler: Handler = async (c) => {
              const params = c.req.param();
              if (import.meta.env.DEV) {
                const routeFileUrl = pathToFileURL(routeFile).href;
                const updatedRoute = await import(
                  /* @vite-ignore */ `${routeFileUrl}?update=${Date.now()}`
                );
                return await updatedRoute[method](c.req.raw, { params });
              }
              return await route[method](c.req.raw, { params });
            };
            const methodLowercase = method.toLowerCase();
            switch (methodLowercase) {
              case 'get':
                api.get(honoPath, handler);
                break;
              case 'post':
                api.post(honoPath, handler);
                break;
              case 'put':
                api.put(honoPath, handler);
                break;
              case 'delete':
                api.delete(honoPath, handler);
                break;
              case 'patch':
                api.patch(honoPath, handler);
                break;
              default:
                console.warn(`Unsupported method: ${method}`);
                break;
            }
          }
        } catch (error) {
          if (routeFile.includes('test-rpc')) {
            console.error(`❌ Error registering test-rpc route for method ${method}:`, error);
          } else {
            console.error(`Error registering route ${routeFile} for method ${method}:`, error);
          }
        }
      }
    } catch (error) {
      if (routeFile.includes('test-rpc')) {
        console.error(`❌ Error importing test-rpc route file ${routeFile}:`, error);
        console.error('错误详情:', error.message);
        console.error('错误堆栈:', error.stack);
      } else {
        console.error(`Error importing route file ${routeFile}:`, error);
      }
    }
  }
}

// Initial route registration
await registerRoutes();

// Hot reload routes in development
if (import.meta.env.DEV) {
  import.meta.glob('../src/app/api/**/route.js', {
    eager: true,
  });
  if (import.meta.hot) {
    import.meta.hot.accept((newSelf) => {
      registerRoutes().catch((err) => {
        console.error('Error reloading routes:', err);
      });
    });
  }
}

export { api, API_BASENAME };
