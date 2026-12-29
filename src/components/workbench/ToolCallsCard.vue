<script setup>
import { computed } from 'vue'
import {
  Wrench,
  Contact,
  PackageSearch,
  BookSearch,
  CheckCircle2,
  GitBranch,
} from 'lucide-vue-next'

const props = defineProps({
  tools: { type: Array, default: () => [] },
  traceId: { type: String, default: '' },
})

const TOOL_ICONS = {
  get_customer_360: Contact,
  query_orders: PackageSearch,
  search_knowledge: BookSearch,
}

const totalDuration = computed(() => {
  const total = props.tools.reduce((sum, tool) => sum + (parseFloat(tool.duration) || 0), 0)
  return `${total.toFixed(1)}s`
})
</script>

<template>
  <section class="detail-card">
    <header class="card-head">
      <div class="card-title">
        <span class="title-icon blue"><Wrench :size="13" /></span>
        <h3>工具调用摘要</h3>
      </div>
      <span v-if="tools.length" class="count-pill">{{ tools.length }} 次 · {{ totalDuration }}</span>
    </header>

    <div v-if="tools.length" class="tool-list">
      <div v-for="tool in tools" :key="tool.name" class="tool-row">
        <span class="tool-icon">
          <component :is="TOOL_ICONS[tool.name] || Wrench" :size="14" />
        </span>
        <div class="tool-main">
          <code>{{ tool.name }}</code>
          <p>{{ tool.desc }}</p>
        </div>
        <div class="tool-side">
          <span class="tool-dur">{{ tool.duration }}</span>
          <span class="tool-state" title="调用成功">
            <CheckCircle2 :size="12" />
            成功
          </span>
        </div>
      </div>
    </div>

    <div v-else class="card-empty">
      <Wrench :size="17" />
      <p>暂无工具调用</p>
      <span>Agent 执行工具时，会在这里展示调用名称、耗时与状态</span>
    </div>

    <div v-if="tools.length" class="tool-foot">
      <GitBranch :size="12" />
      <span>Trace ID</span>
      <code>{{ traceId || 'tr_9f2a41c8' }}</code>
      <span class="tf-right">已留痕</span>
    </div>
  </section>
</template>

<style scoped>
.detail-card {
  flex: none;
  padding: 10px 11px 9px;
  background: #101b30;
  border: 1px solid #1e2d46;
  border-radius: 14px;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.28), 0 14px 30px -24px rgba(0, 0, 0, 0.7);
}

.card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  min-height: 22px;
}

.card-title {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
}

.title-icon {
  width: 24px;
  height: 24px;
  flex: none;
  display: grid;
  place-items: center;
  border-radius: 7px;
}

.title-icon.blue {
  background: var(--blue-50);
  color: var(--blue);
}

.card-title h3 {
  font-size: 12.8px;
  font-weight: 700;
  color: var(--ink-900);
  white-space: nowrap;
}

.count-pill {
  display: inline-flex;
  align-items: center;
  height: 18px;
  padding: 0 6px;
  border-radius: 99px;
  background: #0b1527;
  color: var(--ink-500);
  font-family: var(--font-mono);
  font-size: 9.8px;
  font-weight: 600;
  white-space: nowrap;
}

.tool-list {
  margin-top: 4px;
  display: flex;
  flex-direction: column;
}

.tool-row {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 3px 0;
}

.tool-row + .tool-row {
  border-top: 1px dashed var(--line-soft);
}

.tool-icon {
  width: 24px;
  height: 24px;
  flex: none;
  display: grid;
  place-items: center;
  border-radius: 7px;
  background: #0b1527;
  border: 1px solid var(--line-soft);
  color: var(--ink-500);
}

.tool-main {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: baseline;
  gap: 7px;
}

.tool-main code {
  flex: none;
  font-family: var(--font-mono);
  font-size: 11.2px;
  font-weight: 600;
  color: var(--ink-800);
  line-height: 1.45;
  white-space: nowrap;
}

.tool-main p {
  flex: 1;
  min-width: 0;
  font-size: 10px;
  color: var(--ink-500);
  line-height: 1.45;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.tool-side {
  flex: none;
  display: flex;
  align-items: center;
  gap: 6px;
}

.tool-dur {
  font-family: var(--font-mono);
  font-size: 10.5px;
  font-weight: 600;
  color: var(--ink-700);
  line-height: 1.4;
}

.tool-state {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  font-size: 9.8px;
  font-weight: 600;
  color: var(--green);
  line-height: 1.4;
}

.tool-foot {
  display: flex;
  align-items: center;
  gap: 5px;
  margin-top: 4px;
  padding-top: 5px;
  border-top: 1px solid var(--line-soft);
  font-size: 10px;
  color: var(--ink-400);
}

.tool-foot code {
  font-family: var(--font-mono);
  font-size: 10px;
  color: var(--ink-600);
  font-weight: 600;
}

.tf-right {
  margin-left: auto;
  color: var(--green);
  font-weight: 600;
}

.card-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 3px;
  padding: 16px 8px 12px;
  text-align: center;
  color: var(--ink-400);
}

.card-empty p {
  margin-top: 2px;
  font-size: 12px;
  font-weight: 600;
  color: var(--ink-600);
}

.card-empty span {
  font-size: 10.8px;
  line-height: 1.5;
  color: var(--ink-400);
}
</style>
