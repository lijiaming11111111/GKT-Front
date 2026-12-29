<script setup>
import { ref, reactive, computed, nextTick, onBeforeUnmount } from 'vue'
import CustomerPanel from '@/components/workbench/CustomerPanel.vue'
import ChatPanel from '@/components/workbench/ChatPanel.vue'
import DetailPanel from '@/components/workbench/DetailPanel.vue'
import SwitchCustomerModal from '@/components/workbench/SwitchCustomerModal.vue'
import { PanelRightOpen, ChevronLeft, ChevronRight } from 'lucide-vue-next'
import { CUSTOMERS, MODELS, DEFAULT_EVIDENCE } from '@/data/mock'
import { useToast } from '@/composables/useToast'
import {
  GEN_PLAN,
  GEN_FINALIZE_MS,
  GEN_TOTAL_SECONDS,
  clone,
  createSeedSession,
  createEmptySession,
  createWriteAction,
  createRunningMessage,
  buildReply,
} from '@/utils/workbench'

defineProps({
  role: { type: String, default: 'manager' },
  operatorName: { type: String, default: '林晓雯' },
})

const { push: pushToast } = useToast()

const sessionMap = reactive(
  Object.fromEntries(CUSTOMERS.map((customer) => [customer.id, createSeedSession(customer)])),
)
const activeId = ref(CUSTOMERS[0].id)
const switchOpen = ref(false)

const activeCustomer = computed(
  () => CUSTOMERS.find((customer) => customer.id === activeId.value) || CUSTOMERS[0],
)
const activeSession = computed(() => sessionMap[activeId.value])

const chatRef = ref(null)
const detailRef = ref(null)

/* ============================================================
   右侧「对象详情」抽屉：可收起 / 拉出，用户选择会记住
   ============================================================ */
const DETAIL_PREF_KEY = 'crm-workbench-detail-open'

function loadDetailOpen() {
  try {
    const raw = localStorage.getItem(DETAIL_PREF_KEY)
    if (raw !== null) return raw === '1'
  } catch {
    // 忽略本地存储读取失败
  }
  return false
}

const detailOpen = ref(loadDetailOpen())

function persistDetailOpen() {
  try {
    localStorage.setItem(DETAIL_PREF_KEY, detailOpen.value ? '1' : '0')
  } catch {
    // 忽略本地存储写入失败
  }
}

function setDetailOpen(open) {
  detailOpen.value = open
  persistDetailOpen()
}

function toggleDetail() {
  setDetailOpen(!detailOpen.value)
}

const hasPendingWrite = computed(() => activeSession.value?.writeAction?.status === 'pending')

let citeFocusTimer = null

onBeforeUnmount(() => {
  if (citeFocusTimer) clearTimeout(citeFocusTimer)
})

/* ============================================================
   Agent 生成流程（全部为前端 Mock 定时器）
   ============================================================ */
const runTimers = new Set()
let runSeq = 0

function clearRunTimers() {
  runTimers.forEach((timer) => clearTimeout(timer))
  runTimers.clear()
}

function schedule(fn, delay, runId, session) {
  const timer = setTimeout(() => {
    runTimers.delete(timer)
    if (!session.generating || session.activeRunId !== runId) return
    fn()
  }, delay)
  runTimers.add(timer)
}

function cancelRun() {
  const session = activeSession.value
  clearRunTimers()
  runSeq += 1
  if (!session || !session.generating) return false

  session.generating = false
  session.activeRunId = null
  session.usage.running = false
  if (session.runStartedAt) {
    session.usage.latencyMs = Math.max(0, Date.now() - session.runStartedAt)
  }

  const runningMsg = session.messages.find((msg) => msg.role === 'assistant' && msg.status === 'running')
  if (runningMsg) {
    runningMsg.status = 'stopped'
    runningMsg.steps.forEach((step) => {
      if (step.status === 'running') {
        step.status = 'stopped'
        step.meta = '已中断'
      }
    })
  }
  return true
}

function finalizeGeneration(session, aiMsg, customer, runId) {
  aiMsg.status = 'done'
  aiMsg.elapsed = GEN_TOTAL_SECONDS
  aiMsg.tokens = 2580
  aiMsg.reply = buildReply(customer)
  aiMsg.feedback = null

  session.evidence = clone(DEFAULT_EVIDENCE)
  session.tools = clone(customer.tools)
  session.writeAction = createWriteAction(customer)
  session.traceId = `tr_${((0x5f2a41c8 + runId * 2654435) >>> 0).toString(16).padStart(8, '0').slice(-8)}`
  session.usage = { tokens: 2580, latencyMs: GEN_FINALIZE_MS, firstTokenMs: 900, running: false }
  session.generating = false
  session.activeRunId = null

  if (!detailOpen.value) {
    pushToast({
      message: '已生成 1 项待确认写操作，点击右侧「对象详情」即可查看并确认',
      tone: 'info',
    })
  }
}

function startGeneration(payload) {
  const session = activeSession.value
  const customer = activeCustomer.value
  if (session.generating) return

  const model = MODELS.find((item) => item.id === payload.modelId) || MODELS[0]
  const runId = ++runSeq
  const now = new Date()
  const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`

  clearRunTimers()

  session.generating = true
  session.activeRunId = runId
  session.runStartedAt = Date.now()
  session.lastModelId = model.id
  session.evidence = []
  session.tools = []
  session.writeAction = null
  session.traceId = ''
  session.usage = { tokens: 120, latencyMs: 0, firstTokenMs: 0, running: true }

  session.messages.push({
    id: `u-${runId}`,
    role: 'user',
    text: payload.text,
    time,
    attachments: payload.attachments || [],
  })
  session.messages.push(createRunningMessage({ id: `a-${runId}`, time, model }))

  // 取回响应式代理，后续对步骤状态的修改才能驱动视图更新
  const aiMsg = session.messages[session.messages.length - 1]

  let cumulative = 0
  GEN_PLAN.forEach((plan, index) => {
    cumulative += plan.duration
    const isLast = index === GEN_PLAN.length - 1
    schedule(
      () => {
        const step = aiMsg.steps[index]
        if (step) {
          step.status = 'done'
          step.meta = plan.meta
        }
        session.usage.tokens = plan.tokens
        aiMsg.tokens = plan.tokens
        if (!isLast) {
          const next = aiMsg.steps[index + 1]
          if (next) {
            next.status = 'running'
            next.meta = '执行中'
          }
        }
      },
      cumulative,
      runId,
      session,
    )
  })

  schedule(
    () => finalizeGeneration(session, aiMsg, customer, runId),
    GEN_FINALIZE_MS,
    runId,
    session,
  )
}

/* ============================================================
   会话事件
   ============================================================ */
function handleSend(payload) {
  if (activeSession.value.generating) return
  startGeneration(payload)
}

function handleStop() {
  if (!activeSession.value.generating) return
  cancelRun()
  pushToast({ message: '已停止生成，可调整问题后重新发送', tone: 'info' })
}

function handleClear() {
  const id = activeId.value
  const prevModel = sessionMap[id]?.lastModelId
  cancelRun()
  const next = createEmptySession()
  if (prevModel) next.lastModelId = prevModel
  sessionMap[id] = next
  detailRef.value?.resetEvidence()
  pushToast({ message: '已清空当前会话', tone: 'info' })
}

function handleNewChat() {
  const id = activeId.value
  const customer = activeCustomer.value
  const prevModel = sessionMap[id]?.lastModelId
  const hadMessages = (sessionMap[id]?.messages?.length || 0) > 0 || sessionMap[id]?.generating
  cancelRun()
  const next = createEmptySession()
  if (prevModel) next.lastModelId = prevModel
  sessionMap[id] = next
  detailRef.value?.resetEvidence()
  nextTick(() => chatRef.value?.focusComposer())
  pushToast({
    message: hadMessages ? `已为 ${customer.name} 开启新对话` : `当前已是 ${customer.name} 的新对话`,
    tone: 'info',
  })
}

function selectCustomer(id) {
  if (id === activeId.value) return
  cancelRun()
  activeId.value = id
  detailRef.value?.resetEvidence()
}

function chooseFromModal(id) {
  switchOpen.value = false
  selectCustomer(id)
}

function handleOpenRecent(item) {
  const customer = CUSTOMERS.find((c) => c.id === item.customerId)
  if (!customer) return
  cancelRun()
  activeId.value = customer.id
  sessionMap[customer.id] = createSeedSession(customer)
  detailRef.value?.resetEvidence()
  pushToast({ message: `已打开最近对话：${item.title}`, tone: 'info' })
}

function handleCite(id) {
  const focus = () => detailRef.value?.focusEvidence(id)
  if (detailOpen.value) {
    focus()
    return
  }
  // 抽屉收起时：点击引用角标自动拉出，等滑出动画结束后再定位到对应证据
  setDetailOpen(true)
  if (citeFocusTimer) clearTimeout(citeFocusTimer)
  citeFocusTimer = setTimeout(() => {
    citeFocusTimer = null
    focus()
  }, 380)
}

function handleFeedback({ id, value }) {
  const msg = activeSession.value.messages.find((item) => item.id === id)
  if (!msg) return
  msg.feedback = msg.feedback === value ? null : value
  if (msg.feedback === 'up') {
    pushToast({ message: '感谢反馈，已记录为「有用」', tone: 'success' })
  } else if (msg.feedback === 'down') {
    pushToast({ message: '已记录反馈，我们会持续优化回答质量', tone: 'info' })
  }
}

function handleRegenerate(index) {
  const session = activeSession.value
  if (session.generating) return
  let userIndex = index - 1
  while (userIndex >= 0 && session.messages[userIndex]?.role !== 'user') userIndex -= 1
  if (userIndex < 0) return

  const userMsg = session.messages[userIndex]
  const payload = {
    text: userMsg.text,
    modelId: session.lastModelId || MODELS[0].id,
    attachments: clone(userMsg.attachments || []),
  }
  session.messages.splice(userIndex)
  startGeneration(payload)
}

function handleNotice(payload) {
  pushToast(payload)
}
</script>

<template>
  <div class="workbench-page">
    <div class="workbench" :class="{ 'detail-closed': !detailOpen }">
      <CustomerPanel
        class="wb-left"
        :customers="CUSTOMERS"
        :active-id="activeId"
        :customer="activeCustomer"
        :role="role"
        @select="selectCustomer"
        @new-chat="handleNewChat"
        @open-recent="handleOpenRecent"
      />

      <ChatPanel
        ref="chatRef"
        class="wb-chat"
        :customer="activeCustomer"
        :session="activeSession"
        :models="MODELS"
        :operator-name="operatorName"
        :detail-open="detailOpen"
        :has-pending-write="hasPendingWrite"
        @toggle-detail="toggleDetail"
        @send="handleSend"
        @stop="handleStop"
        @clear="handleClear"
        @switch="switchOpen = true"
        @cite="handleCite"
        @feedback="handleFeedback"
        @regenerate="handleRegenerate"
        @notice="handleNotice"
      />

      <!-- 右侧对象详情抽屉：默认收起，按需拉出 -->
      <div class="detail-drawer" :aria-hidden="!detailOpen">
        <button
          type="button"
          class="drawer-grip"
          title="收起对象详情"
          aria-label="收起对象详情"
          :tabindex="detailOpen ? 0 : -1"
          @click="setDetailOpen(false)"
        >
          <ChevronRight :size="12" :stroke-width="2.4" />
        </button>
        <DetailPanel
          ref="detailRef"
          class="detail-drawer-panel"
          :customer="activeCustomer"
          :session="activeSession"
          :operator-name="operatorName"
          @notice="handleNotice"
        />
      </div>
    </div>

    <!-- 收起状态：右侧边缘拉手，点击即可拉出详情 -->
    <Transition name="pull-tab">
      <button
        v-if="!detailOpen"
        type="button"
        class="detail-pull-tab"
        aria-label="展开对象详情"
        title="拉出对象详情"
        @click="setDetailOpen(true)"
      >
        <span v-if="hasPendingWrite" class="pull-badge">1</span>
        <PanelRightOpen :size="15" />
        <span class="pull-text">对象详情</span>
        <ChevronLeft :size="13" class="pull-chev" />
      </button>
    </Transition>

    <SwitchCustomerModal
      v-if="switchOpen"
      :customers="CUSTOMERS"
      :active-id="activeId"
      @select="chooseFromModal"
      @close="switchOpen = false"
    />
  </div>
</template>

<style scoped>
.workbench-page {
  position: relative;
  height: 100%;
  overflow-x: auto;
  overflow-y: hidden;
}

.workbench {
  height: 100%;
  min-width: 1160px;
  display: flex;
  align-items: stretch;
  gap: 12px;
  padding: 12px 16px 14px;
  overflow: hidden;
}

.wb-left {
  flex: 0 0 22%;
  min-width: 250px;
}

.wb-chat {
  flex: 1 1 0;
  min-width: 0;
}

/* ---------- 右侧抽屉 ---------- */
.detail-drawer {
  position: relative;
  flex: 0 0 30%;
  min-width: 0;
  margin-right: 0;
  opacity: 1;
  transition:
    margin-right 0.38s cubic-bezier(0.22, 0.8, 0.24, 1),
    opacity 0.26s ease;
  will-change: margin-right;
}

.detail-drawer-panel {
  width: 100%;
}

.workbench.detail-closed .detail-drawer {
  /* 负外边距抵消抽屉占位：详情内容宽度不变、整体滑出，对话区顺势铺满 */
  margin-right: calc(-30% - 12px);
  opacity: 0;
  pointer-events: none;
}

.drawer-grip {
  position: absolute;
  left: -12px;
  top: 50%;
  transform: translateY(-50%);
  z-index: 8;
  width: 13px;
  height: 56px;
  display: grid;
  place-items: center;
  border-radius: 7px;
  border: 1px solid rgba(96, 165, 250, 0.32);
  background: linear-gradient(180deg, #1a2c4a 0%, #111d33 100%);
  color: var(--brand-700);
  box-shadow: 0 8px 18px -10px rgba(0, 0, 0, 0.75);
  transition:
    left 0.16s ease,
    background 0.16s ease,
    border-color 0.16s ease,
    color 0.16s ease;
}

.drawer-grip:hover {
  left: -15px;
  background: #20375c;
  border-color: rgba(96, 165, 250, 0.58);
  color: #dbeafe;
}

/* ---------- 收起时的右侧拉手 ---------- */
.detail-pull-tab {
  position: absolute;
  right: 0;
  top: 50%;
  z-index: 25;
  width: 34px;
  padding: 12px 0 11px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 7px;
  border-radius: 12px 0 0 12px;
  border: 1px solid rgba(96, 165, 250, 0.34);
  border-right: 0;
  background: linear-gradient(180deg, #172a48 0%, #101b30 100%);
  color: var(--brand-600);
  box-shadow: -12px 12px 30px -12px rgba(0, 0, 0, 0.7), inset 0 1px 0 rgba(255, 255, 255, 0.06);
  transform: translateY(-50%);
  transition:
    width 0.18s ease,
    background 0.18s ease,
    border-color 0.18s ease,
    box-shadow 0.18s ease;
}

.detail-pull-tab:hover {
  width: 38px;
  border-color: rgba(96, 165, 250, 0.6);
  background: linear-gradient(180deg, #1d3458 0%, #12203a 100%);
  box-shadow: -14px 14px 34px -12px rgba(0, 0, 0, 0.78), 0 0 18px -4px rgba(59, 130, 246, 0.35);
}

.pull-text {
  writing-mode: vertical-rl;
  font-size: 11.5px;
  font-weight: 600;
  letter-spacing: 0.16em;
  color: var(--ink-700);
  line-height: 1;
}

.pull-chev {
  color: var(--brand-600);
  opacity: 0.85;
}

.pull-badge {
  position: absolute;
  top: -7px;
  right: 3px;
  min-width: 17px;
  height: 17px;
  padding: 0 4px;
  display: grid;
  place-items: center;
  border-radius: 99px;
  background: var(--amber);
  color: #1c1403;
  font-size: 9.5px;
  font-weight: 800;
  line-height: 1;
  box-shadow: 0 0 0 2px #0a1324, 0 0 12px rgba(251, 191, 36, 0.5);
  animation: badgePulse 1.9s ease-in-out infinite;
}

@keyframes badgePulse {
  0%,
  100% {
    box-shadow: 0 0 0 2px #0a1324, 0 0 0 0 rgba(251, 191, 36, 0.45);
  }
  50% {
    box-shadow: 0 0 0 2px #0a1324, 0 0 0 5px rgba(251, 191, 36, 0);
  }
}

.pull-tab-enter-active,
.pull-tab-leave-active {
  transition:
    opacity 0.22s ease,
    transform 0.3s cubic-bezier(0.22, 0.8, 0.24, 1);
}

.pull-tab-enter-from,
.pull-tab-leave-to {
  opacity: 0;
  transform: translate(100%, -50%);
}
</style>
