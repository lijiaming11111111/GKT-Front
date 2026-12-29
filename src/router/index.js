// ============================================================
// router/index.js —— 路由配置
// 决定浏览器地址对应显示哪个页面：
//   /users/login → views/LoginView.vue（登录页，路径和后端登录接口一样）
//   /           → views/HomeView.vue（主页面）
// ============================================================

import { createRouter, createWebHistory } from 'vue-router'
import LoginView from '@/views/LoginView.vue'
import HomeView from '@/views/HomeView.vue'

const router = createRouter({
  // createWebHistory：用正常地址（/users/login），地址里不带 #
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      component: HomeView,
      // meta 是给路由附加的自定义信息，这里标记"需要登录才能访问"
      meta: { requiresAuth: true }
    },
    {
      path: '/users/login',
      component: LoginView
    }
  ]
})

// 全局前置守卫：每次跳转页面前都会执行
router.beforeEach((to) => {
  // 本地有 token 就认为已登录（和 api/user.js 存 token 的地方是同一个）
  const isLoggedIn = !!localStorage.getItem('token')

  // 没登录还想访问需要登录的页面（比如默认地址 /）→ 跳到登录页
  if (to.meta.requiresAuth && !isLoggedIn) {
    return '/users/login'
  }

  // 已经登录了还去登录页 → 回到默认地址 /
  if (to.path === '/users/login' && isLoggedIn) {
    return '/'
  }
})

export default router
