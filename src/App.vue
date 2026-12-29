<script setup>
// ============================================================
// App.vue —— 根组件
// 只负责按当前路由渲染页面：
//   /             → views/HomeView.vue（深色工作台，需要登录）
//   /users/login  → views/LoginView.vue（登录页）
// 登录态与路由守卫逻辑见 router/index.js
// ============================================================
</script>

<template> 
  <router-view />
</template>
