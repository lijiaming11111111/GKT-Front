<script setup>
// ============================================================
// views/HomeView.vue —— 深色工作台首页（地址：/）
// 顶部栏 + 三个 Tab：【AI 工作台】【知识库管理】【评测与 Trace】
// 需要登录后才能访问，退出登录由 TopBar 调用 api/user.js 的 logout() 后回到登录页
// ============================================================

import { ref, computed } from 'vue'
import TopBar from '@/components/layout/TopBar.vue'
import ToastStack from '@/components/ui/ToastStack.vue'
import WorkbenchView from '@/views/WorkbenchView.vue'
import KnowledgeBaseView from '@/views/KnowledgeBaseView.vue'
import EvaluationView from '@/views/EvaluationView.vue'

const activeTab = ref('workbench')
const role = ref('manager')

// 与原登录逻辑保持一致：登录成功后用户名保存在 localStorage 的 username 中
const operatorName = computed(() => {
  const name = (localStorage.getItem('username') || '').trim()
  return name || '林晓雯'
})
</script>

<template>
  <div class="app-shell">
    <TopBar v-model:active-tab="activeTab" v-model:role="role" />

    <main class="app-main">
      <Transition name="tab-fade" mode="out-in">
        <WorkbenchView
          v-if="activeTab === 'workbench'"
          key="workbench"
          :role="role"
          :operator-name="operatorName"
        />
        <KnowledgeBaseView v-else-if="activeTab === 'knowledge'" key="knowledge" />
        <EvaluationView v-else key="evaluation" />
      </Transition>
    </main>

    <ToastStack />
  </div>
</template>

<style scoped>
.app-shell {
  height: 100vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: var(--bg);
}

.app-main {
  flex: 1;
  min-height: 0;
  position: relative;
  overflow: hidden;
  background:
    radial-gradient(1000px 480px at 8% -12%, rgba(45, 108, 255, 0.2), transparent 62%),
    radial-gradient(900px 420px at 96% -8%, rgba(34, 211, 238, 0.1), transparent 62%),
    radial-gradient(900px 600px at 50% 112%, rgba(29, 78, 216, 0.12), transparent 64%),
    #070d19;
}

.tab-fade-enter-active,
.tab-fade-leave-active {
  transition: opacity 0.16s ease, transform 0.16s ease;
}

.tab-fade-enter-from {
  opacity: 0;
  transform: translateY(4px);
}

.tab-fade-leave-to {
  opacity: 0;
  transform: translateY(-3px);
}
</style>
