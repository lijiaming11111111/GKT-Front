<script setup>
import { Brain, Sparkles, LockKeyhole } from 'lucide-vue-next'

defineProps({
  items: { type: Array, default: () => [] },
})
</script>

<template>
  <section class="detail-card">
    <header class="card-head">
      <div class="card-title">
        <span class="title-icon violet"><Brain :size="14" /></span>
        <h3>客户记忆标签</h3>
      </div>
      <span class="mem-chip">
        <Sparkles :size="10" />
        跨会话记忆
      </span>
    </header>

    <div class="memory-list">
      <div v-for="item in items" :key="item.label" class="memory-row">
        <span class="mem-label" :class="`tone-${item.tone}`">{{ item.label }}</span>
        <span class="mem-colon">：</span>
        <span class="mem-value">{{ item.value }}</span>
        <span class="mem-dot" :class="`dot-${item.tone}`"></span>
      </div>
    </div>

    <p class="memory-foot">
      <LockKeyhole :size="11" />
      由历史跟进与会话自动沉淀 · 仅当前客户可见
    </p>
  </section>
</template>

<style scoped>
.detail-card {
  flex: none;
  padding: 9px 11px 7px;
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

.title-icon.violet {
  background: var(--violet-50);
  color: var(--violet);
}

.card-title h3 {
  font-size: 12.8px;
  font-weight: 700;
  color: var(--ink-900);
  white-space: nowrap;
}

.mem-chip {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  height: 19px;
  padding: 0 6px;
  border-radius: 99px;
  background: var(--violet-50);
  color: var(--violet);
  font-size: 9.8px;
  font-weight: 600;
  white-space: nowrap;
}

.memory-list {
  margin-top: 6px;
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.memory-row {
  display: flex;
  align-items: center;
  gap: 0;
  min-height: 22px;
  padding: 1px 7px 1px 3px;
  border-radius: 8px;
  background: #0b1527;
  border: 1px solid #18263d;
}

.mem-label {
  flex: none;
  display: inline-flex;
  align-items: center;
  height: 18px;
  padding: 0 6px;
  border-radius: 5px;
  font-size: 10px;
  font-weight: 600;
  line-height: 1;
  white-space: nowrap;
}

.tone-blue {
  background: var(--blue-50);
  color: var(--blue);
}

.tone-amber {
  background: var(--amber-50);
  color: var(--amber);
}

.tone-green {
  background: var(--green-50);
  color: var(--green);
}

.mem-colon {
  margin-left: 1px;
  color: var(--ink-300);
  font-size: 11px;
}

.mem-value {
  flex: 1;
  min-width: 0;
  font-size: 11.5px;
  font-weight: 600;
  color: var(--ink-800);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.mem-dot {
  width: 5px;
  height: 5px;
  flex: none;
  border-radius: 50%;
}

.dot-blue {
  background: #6f95f5;
}

.dot-amber {
  background: #dfa43c;
}

.dot-green {
  background: #3fb286;
}

.memory-foot {
  display: flex;
  align-items: center;
  gap: 4px;
  margin-top: 4px;
  padding-top: 4px;
  border-top: 1px dashed var(--line-soft);
  font-size: 9.8px;
  color: var(--ink-400);
  line-height: 1.4;
}

.memory-foot svg {
  flex: none;
}
</style>
