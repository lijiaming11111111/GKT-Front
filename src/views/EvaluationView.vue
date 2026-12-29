<script setup>
import { ref, computed, onBeforeUnmount } from 'vue'
import {
  Play,
  Timer,
  Coins,
  Check,
  TriangleAlert,
  GitBranch,
  Layers,
  Sparkles,
  CircleAlert,
  RefreshCw,
} from 'lucide-vue-next'
import { EVAL_CASES, EVAL_TRACE_STEPS } from '@/data/mock'
import { useToast } from '@/composables/useToast'

const { push: toast } = useToast()

const cases = EVAL_CASES
const selectedId = ref(cases[0].id)
const running = ref(false)
let timer = null

const selectedCase = computed(() => cases.find((item) => item.id === selectedId.value) || cases[0])

const traceSteps = computed(() =>
  EVAL_TRACE_STEPS.map((step, index) => {
    const isLast = index === EVAL_TRACE_STEPS.length - 1
    if (isLast && selectedCase.value.status === 'warning') {
      return {
        ...step,
        status: 'warning',
        desc: '引用一致性校验发现 1 处页码偏移，已标记为待人工复核。',
      }
    }
    return { ...step }
  }),
)

const totalDuration = computed(() => {
  const total = EVAL_TRACE_STEPS.reduce((sum, step) => sum + (parseFloat(step.duration) || 0), 0)
  return `${total.toFixed(1)}s`
})

const totalTokens = computed(() =>
  EVAL_TRACE_STEPS.reduce((sum, step) => sum + (step.tokens || 0), 0).toLocaleString('en-US'),
)

const statusText = computed(() => (selectedCase.value.status === 'warning' ? '需复核' : '执行成功'))

function runEval() {
  if (running.value) return
  running.value = true
  timer = setTimeout(() => {
    running.value = false
    toast({ message: '评测完成：5 个用例通过，1 个用例需复核引用页码', tone: 'success' })
  }, 1100)
}

onBeforeUnmount(() => {
  if (timer) clearTimeout(timer)
})
</script>

<template>
  <div class="page-scroll">
    <div class="page">
      <header class="page-head">
        <div>
          <div class="eyebrow">EVALUATION &amp; TRACE</div>
          <h1>评测与 Trace</h1>
          <p>用回归评测验证回答质量，用全链路 Trace 定位每一次工具调用、知识检索与校验过程。</p>
        </div>
        <div class="head-actions">
          <span class="dataset-chip">
            <Layers :size="13" />
            评测集：客户经营核心集 <code>v2.3</code>
          </span>
          <button type="button" class="btn primary" :disabled="running" @click="runEval">
            <RefreshCw v-if="running" :size="14" class="spin" />
            <Play v-else :size="14" />
            {{ running ? '评测运行中…' : '运行评测' }}
          </button>
        </div>
      </header>

      <div class="eval-layout">
        <!-- 左：用例列表 -->
        <section class="case-card card">
          <header class="case-head">
            <div class="case-title">
              <h3>评测用例</h3>
              <span class="case-count">{{ cases.length }} 条</span>
            </div>
            <span class="case-summary">通过 5 · 需复核 1</span>
          </header>

          <div class="case-list" role="listbox" aria-label="评测用例">
            <button
              v-for="item in cases"
              :key="item.id"
              type="button"
              class="case-item"
              :class="{ active: item.id === selectedId }"
              role="option"
              :aria-selected="item.id === selectedId"
              @click="selectedId = item.id"
            >
              <span class="case-state" :class="item.status">
                <TriangleAlert v-if="item.status === 'warning'" :size="13" />
                <Check v-else :size="13" :stroke-width="2.8" />
              </span>
              <span class="case-main">
                <strong>{{ item.name }}</strong>
                <span class="case-meta">{{ item.category }} · {{ item.duration }}</span>
              </span>
              <span class="case-score" :class="item.status">
                <strong>{{ item.score }}</strong>
                <small>分</small>
              </span>
            </button>
          </div>

          <footer class="case-foot">
            <Sparkles :size="12" />
            评测集覆盖摘要、政策问答、话术、引用溯源与安全合规 5 类场景
          </footer>
        </section>

        <!-- 右：Trace 详情 -->
        <div class="trace-col">
          <section class="trace-card card">
            <header class="trace-head">
              <div class="trace-title">
                <span class="trace-icon"><GitBranch :size="15" /></span>
                <div>
                  <h3>Trace 详情</h3>
                  <p>{{ selectedCase.name }}</p>
                </div>
              </div>
              <div class="trace-meta">
                <span class="trace-id">{{ selectedCase.traceId }}</span>
                <span class="trace-badge" :class="selectedCase.status">
                  <TriangleAlert v-if="selectedCase.status === 'warning'" :size="11" />
                  <Check v-else :size="11" :stroke-width="2.8" />
                  {{ statusText }}
                </span>
              </div>
            </header>

            <div class="trace-stats">
              <div class="ts-item">
                <Timer :size="14" />
                <span class="ts-label">总耗时</span>
                <strong>{{ totalDuration }}</strong>
              </div>
              <div class="ts-item">
                <Coins :size="14" />
                <span class="ts-label">Token 消耗</span>
                <strong>{{ totalTokens }}</strong>
              </div>
              <div class="ts-item">
                <Layers :size="14" />
                <span class="ts-label">执行步骤</span>
                <strong>{{ traceSteps.length }} 步</strong>
              </div>
              <div class="ts-item">
                <Sparkles :size="14" />
                <span class="ts-label">模型</span>
                <strong>CRM-Pro</strong>
              </div>
            </div>

            <div class="trace-steps">
              <div
                v-for="(step, index) in traceSteps"
                :key="step.id"
                class="trace-step"
                :class="step.status"
              >
                <div class="step-rail">
                  <span class="step-dot">
                    <TriangleAlert v-if="step.status === 'warning'" :size="11" />
                    <Check v-else :size="11" :stroke-width="2.8" />
                  </span>
                  <span v-if="index < traceSteps.length - 1" class="step-line"></span>
                </div>
                <div class="step-body">
                  <div class="step-top">
                    <span class="step-type">{{ step.type }}</span>
                    <code v-if="step.tool" class="step-tool">{{ step.tool }}</code>
                    <span class="step-spacer"></span>
                    <span v-if="step.tokens" class="step-tokens">{{ step.tokens }} tok</span>
                    <span class="step-dur">{{ step.duration }}</span>
                  </div>
                  <p class="step-desc">{{ step.desc }}</p>
                </div>
              </div>
            </div>
          </section>

          <section class="result-card card">
            <header class="result-head">
              <div>
                <h3>评测结论</h3>
                <p>{{ selectedCase.summary }}</p>
              </div>
              <span class="result-score" :class="selectedCase.status">{{ selectedCase.score }}<small>/ 100</small></span>
            </header>
            <div class="checks">
              <div v-for="check in selectedCase.checks" :key="check.label" class="check-row">
                <span class="check-label">{{ check.label }}</span>
                <span class="check-value">{{ check.value }}</span>
              </div>
            </div>
            <footer class="result-foot">
              <CircleAlert :size="12" />
              评测结果仅用于静态原型演示，评分与耗时均为 Mock 数据
            </footer>
          </section>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.page-scroll {
  height: 100%;
  overflow-y: auto;
}

.page {
  max-width: 1360px;
  margin: 0 auto;
  padding: 22px 24px 30px;
}

.page-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 18px;
  margin-bottom: 16px;
}

.eyebrow {
  font-size: 10.5px;
  font-weight: 700;
  letter-spacing: 0.13em;
  color: var(--brand-600);
}

.page-head h1 {
  margin-top: 3px;
  font-size: 23px;
  font-weight: 700;
  color: var(--ink-900);
  letter-spacing: 0.01em;
}

.page-head p {
  margin-top: 4px;
  font-size: 12.8px;
  color: var(--ink-500);
}

.head-actions {
  flex: none;
  display: flex;
  align-items: center;
  gap: 8px;
}

.dataset-chip {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 34px;
  padding: 0 10px;
  border-radius: 9px;
  border: 1px solid var(--line-strong);
  background: #101b30;
  color: var(--ink-600);
  font-size: 12px;
  white-space: nowrap;
}

.dataset-chip svg {
  color: var(--ink-400);
}

.dataset-chip code {
  font-family: var(--font-mono);
  font-size: 11px;
  font-weight: 600;
  color: var(--ink-800);
}

.btn {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 34px;
  padding: 0 13px;
  border-radius: 9px;
  font-size: 12.5px;
  font-weight: 600;
  white-space: nowrap;
}

.btn.primary {
  background: linear-gradient(135deg, #4f94ff 0%, #3379f0 55%, #2362d8 100%);
  color: #fff;
  box-shadow: 0 7px 15px -9px rgba(47, 118, 240, 0.72), inset 0 1px 0 rgba(255, 255, 255, 0.24);
  transition: filter 0.15s, transform 0.15s, opacity 0.15s;
}

.btn.primary:hover:not(:disabled) {
  filter: brightness(1.04);
  transform: translateY(-1px);
}

.btn.primary:disabled {
  opacity: 0.75;
}

.card {
  background: #0d172a;
  border: 1px solid #1c2a42;
  border-radius: var(--r-lg);
  box-shadow: var(--shadow-md);
}

.eval-layout {
  display: grid;
  grid-template-columns: 350px minmax(0, 1fr);
  gap: 14px;
  align-items: start;
}

.case-card {
  overflow: hidden;
}

.case-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 13px 14px 10px;
  border-bottom: 1px solid var(--line-soft);
}

.case-title {
  display: flex;
  align-items: center;
  gap: 6px;
}

.case-title h3 {
  font-size: 13px;
  font-weight: 700;
  color: var(--ink-900);
}

.case-count {
  display: inline-flex;
  align-items: center;
  height: 18px;
  padding: 0 6px;
  border-radius: 99px;
  background: #16233a;
  color: var(--ink-500);
  font-size: 10px;
  font-weight: 600;
}

.case-summary {
  font-size: 10.8px;
  color: var(--ink-500);
  white-space: nowrap;
}

.case-list {
  display: flex;
  flex-direction: column;
  gap: 3px;
  padding: 7px;
}

.case-item {
  position: relative;
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 8px 9px;
  border-radius: 10px;
  border: 1px solid transparent;
  text-align: left;
  transition: background 0.14s, border-color 0.14s;
}

.case-item:hover {
  background: #142138;
}

.case-item.active {
  background: linear-gradient(135deg, rgba(59, 130, 246, 0.2) 0%, rgba(59, 130, 246, 0.09) 100%);
  border-color: rgba(96, 165, 250, 0.42);
}

.case-item.active::before {
  content: '';
  position: absolute;
  left: 0;
  top: 50%;
  width: 3px;
  height: 20px;
  margin-top: -10px;
  border-radius: 0 3px 3px 0;
  background: var(--brand-600);
}

.case-state {
  width: 24px;
  height: 24px;
  flex: none;
  display: grid;
  place-items: center;
  border-radius: 7px;
}

.case-state.passed {
  background: var(--green-50);
  color: var(--green);
}

.case-state.warning {
  background: var(--amber-50);
  color: var(--amber);
}

.case-main {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 1px;
}

.case-main strong {
  font-size: 12.3px;
  font-weight: 600;
  color: var(--ink-900);
  line-height: 1.45;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.case-meta {
  font-size: 10.5px;
  color: var(--ink-500);
  line-height: 1.45;
}

.case-score {
  flex: none;
  display: inline-flex;
  align-items: baseline;
  gap: 1px;
  padding: 2px 6px;
  border-radius: 7px;
  background: #16233a;
}

.case-score strong {
  font-family: var(--font-mono);
  font-size: 12.5px;
  font-weight: 700;
  color: var(--ink-800);
}

.case-score small {
  font-size: 9.5px;
  color: var(--ink-400);
}

.case-score.warning {
  background: var(--amber-50);
}

.case-score.warning strong {
  color: var(--amber);
}

.case-foot {
  display: flex;
  align-items: flex-start;
  gap: 5px;
  padding: 10px 14px;
  border-top: 1px solid var(--line-soft);
  background: #0a1324;
  font-size: 10.8px;
  line-height: 1.55;
  color: var(--ink-500);
}

.case-foot svg {
  flex: none;
  margin-top: 2px;
  color: var(--brand);
}

.trace-col {
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-width: 0;
}

.trace-card {
  padding: 14px 16px 15px;
}

.trace-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}

.trace-title {
  display: flex;
  align-items: center;
  gap: 9px;
  min-width: 0;
}

.trace-icon {
  width: 32px;
  height: 32px;
  flex: none;
  display: grid;
  place-items: center;
  border-radius: 9px;
  background: linear-gradient(140deg, #4f94ff 0%, #2362d8 100%);
  color: #fff;
  box-shadow: 0 6px 14px -8px rgba(47, 118, 240, 0.7);
}

.trace-title h3 {
  font-size: 13.5px;
  font-weight: 700;
  color: var(--ink-900);
  line-height: 1.4;
}

.trace-title p {
  margin-top: 1px;
  font-size: 11.5px;
  color: var(--ink-500);
}

.trace-meta {
  display: flex;
  align-items: center;
  gap: 7px;
  flex-wrap: wrap;
}

.trace-id {
  font-family: var(--font-mono);
  font-size: 11px;
  font-weight: 600;
  color: var(--ink-600);
  padding: 3px 7px;
  border-radius: 6px;
  background: #0b1527;
  border: 1px solid var(--line);
}

.trace-badge {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  height: 22px;
  padding: 0 7px;
  border-radius: 99px;
  font-size: 10.5px;
  font-weight: 600;
  white-space: nowrap;
}

.trace-badge.passed {
  background: var(--green-50);
  color: var(--green);
}

.trace-badge.warning {
  background: var(--amber-50);
  color: var(--amber);
}

.trace-stats {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 0;
  margin-top: 12px;
  border: 1px solid #1e2d46;
  border-radius: 11px;
  background: #0c1629;
  overflow: hidden;
}

.ts-item {
  position: relative;
  display: flex;
  align-items: center;
  gap: 5px;
  padding: 9px 10px;
  min-width: 0;
}

.ts-item + .ts-item::before {
  content: '';
  position: absolute;
  left: 0;
  top: 8px;
  bottom: 8px;
  width: 1px;
  background: #1e2d46;
}

.ts-item svg {
  flex: none;
  color: var(--ink-400);
}

.ts-label {
  font-size: 10.8px;
  color: var(--ink-500);
  white-space: nowrap;
}

.ts-item strong {
  margin-left: auto;
  font-family: var(--font-mono);
  font-size: 11.5px;
  font-weight: 700;
  color: var(--ink-900);
  white-space: nowrap;
}

.trace-steps {
  margin-top: 14px;
  display: flex;
  flex-direction: column;
}

.trace-step {
  display: flex;
  align-items: flex-start;
  gap: 10px;
}

.step-rail {
  flex: none;
  width: 24px;
  display: flex;
  flex-direction: column;
  align-items: center;
  align-self: stretch;
}

.step-dot {
  width: 22px;
  height: 22px;
  flex: none;
  margin-top: 1px;
  display: grid;
  place-items: center;
  border-radius: 50%;
  background: rgba(52, 211, 153, 0.14);
  border: 1px solid rgba(52, 211, 153, 0.55);
  color: var(--green);
}

.trace-step.warning .step-dot {
  background: var(--amber-50);
  border-color: rgba(251, 191, 36, 0.5);
  color: var(--amber);
}

.step-line {
  flex: 1;
  width: 2px;
  min-height: 18px;
  margin: 3px 0;
  border-radius: 2px;
  background: linear-gradient(180deg, rgba(52, 211, 153, 0.5), #22324c);
}

.step-body {
  flex: 1;
  min-width: 0;
  padding-bottom: 13px;
}

.trace-step:last-child .step-body {
  padding-bottom: 0;
}

.step-top {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
  min-height: 24px;
}

.step-type {
  font-size: 12.5px;
  font-weight: 700;
  color: var(--ink-900);
}

.step-tool {
  font-family: var(--font-mono);
  font-size: 10.3px;
  font-weight: 600;
  color: var(--ink-600);
  padding: 2px 5px;
  border-radius: 5px;
  background: #0b1527;
  border: 1px solid var(--line-soft);
}

.step-spacer {
  flex: 1;
}

.step-tokens {
  font-family: var(--font-mono);
  font-size: 10px;
  color: var(--ink-400);
  white-space: nowrap;
}

.step-dur {
  font-family: var(--font-mono);
  font-size: 10.5px;
  font-weight: 600;
  color: var(--ink-700);
  padding: 1px 5px;
  border-radius: 5px;
  background: #16233a;
  white-space: nowrap;
}

.step-desc {
  margin-top: 3px;
  font-size: 12px;
  line-height: 1.65;
  color: var(--ink-600);
}

.result-card {
  padding: 14px 16px 12px;
}

.result-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 14px;
}

.result-head h3 {
  font-size: 13.5px;
  font-weight: 700;
  color: var(--ink-900);
}

.result-head p {
  margin-top: 3px;
  font-size: 12px;
  line-height: 1.65;
  color: var(--ink-600);
}

.result-score {
  flex: none;
  font-family: var(--font-mono);
  font-size: 24px;
  font-weight: 700;
  line-height: 1.2;
  color: var(--green-600);
  letter-spacing: -0.02em;
}

.result-score.warning {
  color: var(--amber);
}

.result-score small {
  margin-left: 2px;
  font-size: 10.5px;
  font-weight: 500;
  color: var(--ink-400);
  letter-spacing: 0;
}

.checks {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
  margin-top: 11px;
}

.check-row {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 8px 10px;
  border-radius: 9px;
  background: #0c1629;
  border: 1px solid #1e2d46;
}

.check-label {
  font-size: 10.5px;
  color: var(--ink-500);
}

.check-value {
  font-family: var(--font-mono);
  font-size: 14px;
  font-weight: 700;
  color: var(--ink-900);
  line-height: 1.4;
}

.result-foot {
  display: flex;
  align-items: center;
  gap: 5px;
  margin-top: 10px;
  padding-top: 9px;
  border-top: 1px dashed var(--line-soft);
  font-size: 10.5px;
  color: var(--ink-400);
}

@media (max-width: 1180px) {
  .eval-layout {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
