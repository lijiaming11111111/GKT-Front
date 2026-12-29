import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// Vite 配置：注册 Vue 插件，让 .vue 文件能被编译
export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      // 用 @ 代表 src 目录：import 时可以写 '@/api/user.js'，不用数 ../ 层级
      '@': fileURLToPath(new URL('./src', import.meta.url))
    }
  },
  server: {
    proxy: {
      // 把 /users 开头的请求转发给后端，开发时避免浏览器 CORS 跨域问题
      '/users': {
        target: 'http://127.0.0.1:8080',
        changeOrigin: true,
        // 登录页地址也是 /users/login，和后端登录接口同路径，所以要区分一下：
        // 浏览器地址栏直接打开页面时，请求头 Accept 里带 text/html，这不是接口请求，
        // 返回 '/index.html' 让 Vite 跳过代理、正常返回前端页面
        bypass(req) {
          if (req.headers.accept && req.headers.accept.includes('text/html')) {
            return '/index.html'
          }
        }
      },
      // 预警统计接口
      '/warning': {
        target: 'http://127.0.0.1:8080',
        changeOrigin: true
      },
      '/ai':{
        target: 'http://127.0.0.1:8080',
        changeOrigin: true
      }
    }
  }
})
