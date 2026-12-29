<script setup>
// ============================================================
// layouts/AdminLayout.vue —— 后台整体框架
// 结构：顶部栏（左上 Logo，右上头像 + 用户名 + 退出登录）
//       + 左侧导航栏 + 右侧内容区（<slot /> 放具体页面内容）
// 页面（如 views/HomeView.vue）只要用这个组件包住自己的内容即可。
// ============================================================

// ref 用来创建响应式变量：普通变量改了页面不会变，ref 改了页面会自动刷新
import { ref } from 'vue'

// useRouter() 用来跳转页面，退出登录后跳回登录页
import { useRouter } from 'vue-router'

// 退出登录接口
import { logout } from '@/api/user.js'

// Logo 图片：用 import 引入后，Vite 会自动处理图片路径并打包
import logo from '@/assets/logo.png'

const router = useRouter()

// ---------- 1. 接收父组件传进来的数据 ----------

// menus：菜单列表，如 [{ key: 'ai-chat', label: 'AI 对话' }]
// activeMenu：当前选中的菜单 key（父组件用 v-model:activeMenu 绑定）
defineProps({
  menus: { type: Array, required: true },
  activeMenu: { type: String, required: true }
})

// 点击菜单时通知父组件更新选中的菜单（对应 v-model:activeMenu）
const emit = defineEmits(['update:activeMenu'])

// ---------- 2. 顶部栏：用户名、头像 ----------

// 登录成功时 api/user.js 把账号名存进了 localStorage，这里取出来显示；
// 取不到（比如旧版本登录的）就显示"用户"
const username = ref(localStorage.getItem('username') || '用户')

// 头像里显示的文字：取用户名第一个字符（暂时没有头像图片，用色块占位）
const avatarText = username.value.charAt(0).toUpperCase()

// ---------- 3. 退出登录 ----------

async function handleLogout() {
  // 调用后端退出接口，api/user.js 里会清掉本地保存的 token 和用户名
  await logout()
  // 跳回登录页
  router.push('/users/login')
}

</script>

<template>
  <div class="app-layout">
    <!-- 顶部栏：左边品牌，右边用户 -->
    <header class="topbar">
      <!-- 左上角：只放 Logo -->
      <div class="brand">
        <!-- Logo 图片（src/assets/logo.png），:src 绑定 import 进来的图片地址 -->
        <img :src="logo" alt="GKT" class="logo" />
      </div>

      <!-- 右上角：头像 + 用户名 + 退出登录 -->
      <div class="user-area">
        <!-- 暂时没有头像图片，用用户名首字圆形色块占位 -->
        <div class="avatar">{{ avatarText }}</div>
        <span class="username">{{ username }}</span>
        <button class="logout-btn" @click="handleLogout">退出登录</button>
      </div>
    </header>

    <!-- 下半部分：左边导航栏 + 右边内容区 -->
    <div class="main">
      <!-- 左侧导航栏 -->
      <nav class="sidebar">
        <p class="sidebar-title">功能菜单</p>
        <ul>
          <!-- v-for 按 menus 数组循环生成菜单项；点击后通知父组件切换选中 -->
          <li
            v-for="menu in menus"
            :key="menu.key"
            :class="{ active: activeMenu === menu.key }"
            @click="emit('update:activeMenu', menu.key)"
          >
            <span class="menu-dot"></span>
            {{ menu.label }}
          </li>
        </ul>
      </nav>

      <!-- 右侧内容区：具体页面内容由使用方通过插槽放进这里 -->
      <main class="content">
        <slot />
      </main>
    </div>
  </div>
</template>

<style scoped>
/* ---------- 整体布局 ---------- */
.app-layout {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background: #f1f5f9;
}

/* ---------- 顶部栏 ---------- */
.topbar {
  position: relative;
  z-index: 10;
  display: flex;
  align-items: center;
  justify-content: space-between; /* 左右两端对齐：品牌靠左，用户靠右 */
  height: 60px;
  padding: 0 24px;
  background: #fff;
  border-bottom: 1px solid #e2e8f0;
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
  flex-shrink: 0;
}

.brand {
  display: flex;
  align-items: center;
}

/* Logo 图片：固定高度，宽度按原图比例自适应 */
.logo {
  height: 48px;
  width: auto;
  display: block;
}

.user-area {
  display: flex;
  align-items: center;
  gap: 12px;
}

/* 头像占位：圆形渐变色块显示用户名首字 */
.avatar {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
  color: #fff;
  font-size: 14px;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 2px 6px rgba(37, 99, 235, 0.35);
}

.username {
  font-size: 14px;
  font-weight: 500;
  color: #334155;
}

.logout-btn {
  margin-left: 4px;
  font-size: 13px;
  padding: 7px 12px;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  background: #fff;
  color: #475569;
  cursor: pointer;
  transition: color 0.15s, border-color 0.15s, background 0.15s;
}

.logout-btn:hover {
  color: #dc2626;
  border-color: #fecaca;
  background: #fef2f2;
}

/* ---------- 下半部分：导航 + 内容 ---------- */
.main {
  display: flex;
  flex: 1;          /* 占满顶部栏剩下的高度 */
  min-height: 0;
}

/* 左侧导航栏：深蓝底，呼应品牌色 */
.sidebar {
  width: 220px;
  flex-shrink: 0;
  padding: 16px 12px;
  box-sizing: border-box;
  background: linear-gradient(180deg, #0c1f3a 0%, #0a1830 100%);
  color: #cbd5e1;
}

.sidebar-title {
  margin: 4px 10px 10px;
  font-size: 12px;
  letter-spacing: 2px;
  color: #64748b;
}

.sidebar ul {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.sidebar li {
  position: relative;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 11px 14px;
  border-radius: 8px;
  font-size: 14px;
  color: #cbd5e1;
  cursor: pointer;
  transition: background 0.15s, color 0.15s;
}

.sidebar li:hover {
  background: rgba(255, 255, 255, 0.07);
  color: #fff;
}

/* 菜单前的小方块 */
.menu-dot {
  width: 6px;
  height: 6px;
  border-radius: 2px;
  background: #475569;
  transition: background 0.15s, box-shadow 0.15s;
}

/* 当前选中的菜单项 */
.sidebar li.active {
  background: linear-gradient(90deg, rgba(59, 130, 246, 0.35), rgba(59, 130, 246, 0.12));
  color: #fff;
  font-weight: 500;
}

/* 选中项左侧的亮条 */
.sidebar li.active::before {
  content: '';
  position: absolute;
  left: 0;
  top: 8px;
  bottom: 8px;
  width: 3px;
  border-radius: 2px;
  background: #60a5fa;
}

.sidebar li.active .menu-dot {
  background: #60a5fa;
  box-shadow: 0 0 8px rgba(96, 165, 250, 0.8);
}

/* 右侧内容区 */
.content {
  flex: 1;             /* 占满导航栏右边的剩余宽度 */
  padding: 24px 28px;
  box-sizing: border-box;
  overflow: auto;      /* 内容太多时只在内容区内部滚动 */
  background: #f1f5f9;
  display: flex;
  flex-direction: column;
}
</style>
