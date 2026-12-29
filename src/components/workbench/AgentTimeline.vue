<script setup>
import { computed } from 'vue'
import { Workflow, Check, LoaderCircle, CircleStop, CheckCircle2 } from 'lucide-vue-next'

const props = defineProps({
  steps: { type: Array, required: true },
  status: { type: String, default: 'done' },
  elapsed: { type: String, default: '' },
})

const doneCount = computed(() => props.steps.filter((step) => step.status === 'done').length)

const summaryText = computed(() => {
  if (props.status === 'done') return `${props.steps.length} / ${props.steps.length} 已完成`
  if (props.status === 'stopped') return `${doneCount.value} / ${props.steps.length} 已执行`
  return `${doneCount.value} / ${props.steps.length} 步进行中`
})
</script>

<template>
  <div class="timeline" :class="`status-${status}`">
    <div class="tl-head">
      <div class="tl-title">
        <Workflow :size="13" />
        <span>Agent 执行过程</span>
      </div>
      <div class="tl-summary">
        <span v-if="status === 'done' && elapsed" class="tl-time">{{ elapsed }}</span>
        <span class="tl-pill" :class="`pill-${status}`">
          <CheckCircle2 v-if="status === 'done'" :size="12" />
          <LoaderCircle v-else-if="status === 'running'" :size="12" class="spin" />
          <CircleStop v-else :size="12" />
          {{ summaryText }}
        </span>
      </div>
    </div>

    <div class="tl-steps">
      <div
        v-for="(step, index) in steps"
        :key="step.key || index"
        class="tl-step"
        :class="[`step-${step.status}`, { last: index === steps.length - 1 }]"
      >
        <span class="tl-dot">
          <Check v-if="step.status === 'done'" :size="11" :stroke-width="3.2" />
          <LoaderCircle v-else-if="step.status === 'running'" :size="12" class="spin" />
          <CircleStop v-else-if="step.status === 'stopped'" :size="11" />
          <span v-else class="tl-num">{{ index + 1 }}</span>
        </span>
        <div class="tl-text">
          <span class="tl-label">{{ step.label }}</span>
          <span class="tl-meta">{{ step.meta }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.timeline {
  padding: 10px 13px 11px;
  border-radius: 12px;
  border: 1px solid #1c2b44;
  background: linear-gradient(180deg, #0c1629 0%, #0a1323 100%);
  margin-bottom: 10px;
}

.tl-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 11px;
}

.tl-title {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 11.5px;
  font-weight: 700;
  color: var(--ink-700);
  letter-spacing: 0.01em;
}

.tl-title svg {
  color: var(--ink-500);
}

.tl-summary {
  display: inline-flex;
  align-items: center;
  gap: 7px;
}

.tl-time {
  font-family: var(--font-mono);
  font-size: 10.5px;
  color: var(--ink-500);
}

.tl-pill {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  height: 20px;
  padding: 0 7px;
  border-radius: 99px;
  font-size: 10.5px;
  font-weight: 600;
  line-height: 1;
  white-space: nowrap;
}

.pill-done {
  background: var(--green-50);
  color: var(--green);
  box-shadow: inset 0 0 0 1px rgba(52, 211, 153, 0.2);
}

.pill-running {
  background: var(--brand-50);
  color: var(--brand-700);
  box-shadow: inset 0 0 0 1px rgba(96, 165, 250, 0.24);
}

.pill-stopped {
  background: rgba(148, 163, 184, 0.12);
  color: var(--ink-500);
}

.tl-steps {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
}

.tl-step {
  position: relative;
  min-width: 0;
  padding-right: 4px;
}

.tl-step:not(.last)::after {
  content: '';
  position: absolute;
  top: 9.5px;
  left: 25px;
  right: -1px;
  height: 2px;
  border-radius: 2px;
  background: #22324c;
  z-index: 0;
}

.tl-step.step-done:not(.last)::after {
  background: rgba(52, 211, 153, 0.55);
}

.tl-dot {
  position: relative;
  z-index: 1;
  width: 20px;
  height: 20px;
  display: grid;
  place-items: center;
  border-radius: 50%;
  background: #0c1629;
  border: 1.5px solid #2c3e5b;
  color: var(--ink-400);
  transition: background 0.2s, border-color 0.2s, color 0.2s;
}

.step-done .tl-dot {
  background: rgba(52, 211, 153, 0.14);
  border-color: rgba(52, 211, 153, 0.58);
  color: var(--green);
}

.step-running .tl-dot {
  background: var(--brand-50);
  border-color: rgba(96, 165, 250, 0.68);
  color: var(--brand-600);
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.16);
}

.step-stopped .tl-dot {
  background: #16233a;
  border-color: #31435f;
  color: var(--ink-500);
}

.tl-num {
  font-family: var(--font-mono);
  font-size: 10px;
  font-weight: 600;
  line-height: 1;
}

.tl-text {
  display: flex;
  flex-direction: column;
  gap: 1px;
  margin-top: 6px;
  min-width: 0;
}

.tl-label {
  font-size: 11.8px;
  font-weight: 600;
  color: var(--ink-400);
  line-height: 1.45;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  transition: color 0.2s;
}

.step-done .tl-label {
  color: var(--ink-800);
}

.step-running .tl-label {
  color: var(--ink-900);
}

.step-stopped .tl-label {
  color: var(--ink-600);
}

.tl-meta {
  font-family: var(--font-mono);
  font-size: 10px;
  color: var(--ink-400);
  line-height: 1.45;
}

.step-running .tl-meta {
  color: var(--brand-600);
  font-family: inherit;
  font-weight: 500;
}
</style>
