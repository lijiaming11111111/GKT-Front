<script setup>
import { ref, computed, watch, nextTick } from 'vue'
import {
  ArrowLeftRight,
  Trash2,
  Building2,
  Sparkles,
  Star,
  FileText,
  MessageCircle,
  BookOpen,
  ShieldAlert,
  ArrowUpRight,
  LockKeyhole,
  PanelRightOpen,
  PanelRightClose,
} from 'lucide-vue-next'
import UserBubble from './UserBubble.vue'
import AssistantMessage from './AssistantMessage.vue'
import ChatComposer from './ChatComposer.vue'
import { QUICK_COMMANDS } from '@/data/mock'

const props = defineProps({
  customer: { type: Object, required: true },
  session: { type: Object, required: true },
  models: { type: Array, required: true },
  operatorName: { type: String, default: '林晓雯' },
  detailOpen: { type: Boolean, default: false },
  hasPendingWrite: { type: Boolean, default: false },
})
const emit = defineEmits([
  'send',
  'stop',
  'clear',
  'switch',
  'cite',
  'feedback',
  'regenerate',
  'notice',
  'toggle-detail',
])

const CMD_ICONS = {
  summary: FileText,
  talk: MessageCircle,
  policy: BookOpen,
  risk: ShieldAlert,
}

const SUGGESTION_META = {
  summary: { desc: '一页看清客户近况与关键指标', tone: 'blue' },
  talk: { desc: '带引用角标，可直接复制发送', tone: 'orange' },
  policy: { desc: '定位适用条款与政策边界', tone: 'violet' },
  risk: { desc: '识别风险信号并给出挽回动作', tone: 'red' },
}

const FAV_KEY = 'crm-workbench-quick-favorites'

const selectedModelId = ref(props.models[0]?.id || 'crm-pro')
const scrollRef = ref(null)
const composerRef = ref(null)

/* ---------- 快捷指令收藏 ---------- */
function loadFavorites() {
  try {
    const raw = localStorage.getItem(FAV_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed)) return parsed
    }
  } catch {
    // 忽略本地存储读取失败
  }
  return ['summary', 'talk']
}

const favorites = ref(loadFavorites())

function isFavorite(id) {
  return favorites.value.includes(id)
}

function persistFavorites() {
  try {
    localStorage.setItem(FAV_KEY, JSON.stringify(favorites.value))
  } catch {
    // 忽略本地存储写入失败
  }
}

function toggleFavorite(cmd) {
  if (isFavorite(cmd.id)) {
    favorites.value = favorites.value.filter((id) => id !== cmd.id)
    emit('notice', { message: `已取消收藏指令「${cmd.label}」`, tone: 'info' })
  } else {
    favorites.value = [...favorites.value, cmd.id]
    emit('notice', { message: `已收藏指令「${cmd.label}」，下次可快速调用`, tone: 'success' })
  }
  persistFavorites()
}

function sendQuick(cmdId) {
  if (props.session.generating) return
  const cmd = QUICK_COMMANDS.find((item) => item.id === cmdId)
  if (!cmd) return
  emit('send', {
    text: cmd.prompt(props.customer),
    modelId: selectedModelId.value,
    attachments: [],
  })
}

/* ---------- 滚动控制 ---------- */
function scrollToBottom(smooth = false) {
  nextTick(() => {
    const el = scrollRef.value
    if (!el) return
    el.scrollTo({ top: el.scrollHeight, behavior: smooth ? 'smooth' : 'auto' })
  })
}

const flowKey = computed(() =>
  props.session.messages
    .map((msg) => `${msg.id}:${msg.status}:${msg.steps ? msg.steps.map((s) => s.status).join('') : ''}`)
    .join('|'),
)

watch(
  () => props.session.generating,
  (now, before) => {
    if (now) scrollToBottom(false)
    else if (before) scrollToBottom(true)
  },
  { flush: 'post' },
)

watch(
  flowKey,
  () => {
    if (props.session.generating) scrollToBottom(false)
  },
  { flush: 'post' },
)

watch(
  () => props.customer.id,
  () => {
    nextTick(() => {
      if (scrollRef.value) scrollRef.value.scrollTop = 0
    })
  },
  { flush: 'post' },
)

function focusComposer() {
  composerRef.value?.focusInput()
}

defineExpose({ focusComposer })

/* ---------- 消息事件 ---------- */
const firstTime = computed(() => props.session.messages[0]?.time || '10:24')

function handleFeedback(messageId, value) {
  emit('feedback', { id: messageId, value })
}
</script>

<template>
  <section class="chat-panel" aria-label="AI 对话工作区">
    <!-- 顶部：绑定对象 + 会话操作 -->
    <header class="chat-head">
      <div class="bound-object">
        <span class="bound-icon"><Building2 :size="16" /></span>
        <div class="bound-info">
          <div class="bound-line">
            <span class="bound-label">当前客户：</span>
            <strong class="bound-name">{{ customer.name }}</strong>
            <span class="bound-live"><span class="dot"></span>360 已同步</span>
          </div>
          <p class="bound-sub">{{ customer.industry }} · {{ customer.grade }} · 负责人 {{ customer.owner }}</p>
        </div>
      </div>

      <div class="head-actions">
        <button type="button" class="switch-btn" @click="emit('switch')">
          <ArrowLeftRight :size="13" />
          切换
        </button>
        <button
          type="button"
          class="clear-btn"
          :disabled="!session.messages.length && !session.generating"
          @click="emit('clear')"
        >
          <Trash2 :size="13" />
          清空会话
        </button>
        <button
          type="button"
          class="detail-btn"
          :class="{ active: detailOpen }"
          :aria-expanded="detailOpen"
          :title="detailOpen ? '收起对象详情' : '展开对象详情'"
          @click="emit('toggle-detail')"
        >
          <PanelRightClose v-if="detailOpen" :size="13" />
          <PanelRightOpen v-else :size="13" />
          {{ detailOpen ? '收起详情' : '对象详情' }}
          <span
            v-if="hasPendingWrite && !detailOpen"
            class="detail-dot"
            aria-label="有 1 项待确认写操作"
          ></span>
        </button>
      </div>
    </header>

    <!-- 对话滚动区 -->
    <div ref="scrollRef" class="chat-scroll">
      <template v-if="session.messages.length">
        <div class="date-divider">
          <span class="dd-line"></span>
          <span class="dd-text">今天 {{ firstTime }} · 会话 #C-018</span>
          <span class="dd-line"></span>
        </div>

        <div class="msg-flow">
          <template v-for="(msg, index) in session.messages" :key="msg.id">
            <UserBubble v-if="msg.role === 'user'" :message="msg" :operator="operatorName" />
            <AssistantMessage
              v-else
              :message="msg"
              :evidence="session.evidence"
              @cite="emit('cite', $event)"
              @feedback="handleFeedback(msg.id, $event)"
              @regenerate="emit('regenerate', index)"
              @notice="emit('notice', $event)"
            />
          </template>
        </div>
      </template>

      <!-- 空会话欢迎态 -->
      <div v-else class="chat-empty">
        <div class="empty-orb" aria-hidden="true">
          <Sparkles :size="22" :stroke-width="2" />
        </div>
        <h2>今天想先处理哪件事？</h2>
        <p class="empty-desc">
          已绑定 <strong>{{ customer.name }}</strong
          >，我会结合客户 360、订单与知识库，为你生成可溯源的下一步动作。
        </p>

        <div class="suggest-grid">
          <button
            v-for="cmd in QUICK_COMMANDS"
            :key="cmd.id"
            type="button"
            class="suggest-card"
            @click="sendQuick(cmd.id)"
          >
            <span class="sg-icon" :class="`tone-${SUGGESTION_META[cmd.id].tone}`">
              <component :is="CMD_ICONS[cmd.id]" :size="16" />
            </span>
            <span class="sg-body">
              <strong>{{ cmd.label }}</strong>
              <span>{{ SUGGESTION_META[cmd.id].desc }}</span>
            </span>
            <ArrowUpRight :size="14" class="sg-arrow" />
          </button>
        </div>

        <p class="empty-foot">
          <LockKeyhole :size="11" />
          会话仅你可见 · 写操作需人工确认 · 回答内容均可溯源
        </p>
      </div>
    </div>

    <!-- 快捷指令 -->
    <div class="quick-row" aria-label="快捷指令">
      <span class="qr-label">
        <Sparkles :size="12" />
        快捷指令
      </span>
      <div class="qr-chips">
        <div
          v-for="cmd in QUICK_COMMANDS"
          :key="cmd.id"
          class="quick-chip"
          :class="{ favorited: isFavorite(cmd.id), disabled: session.generating }"
        >
          <button
            type="button"
            class="qc-main"
            :disabled="session.generating"
            :title="cmd.prompt(customer)"
            @click="sendQuick(cmd.id)"
          >
            <component :is="CMD_ICONS[cmd.id]" :size="13" />
            {{ cmd.label }}
          </button>
          <button
            type="button"
            class="qc-star"
            :class="{ active: isFavorite(cmd.id) }"
            :title="isFavorite(cmd.id) ? '取消收藏' : '收藏指令'"
            :aria-label="isFavorite(cmd.id) ? `取消收藏 ${cmd.label}` : `收藏 ${cmd.label}`"
            :aria-pressed="isFavorite(cmd.id)"
            @click="toggleFavorite(cmd)"
          >
            <Star :size="11" :fill="isFavorite(cmd.id) ? 'currentColor' : 'none'" />
          </button>
        </div>
      </div>
    </div>

    <!-- 输入区 -->
    <ChatComposer
      ref="composerRef"
      v-model="selectedModelId"
      :customer="customer"
      :session="session"
      :models="models"
      @send="emit('send', $event)"
      @stop="emit('stop')"
      @notice="emit('notice', $event)"
    />
  </section>
</template>

<style scoped>
.chat-panel {
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: var(--r-lg);
  box-shadow: var(--shadow-md);
  overflow: hidden;
}

/* ---------- 顶部栏 ---------- */
.chat-head {
  flex: none;
  min-height: 58px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 9px 15px 9px 16px;
  border-bottom: 1px solid var(--line-soft);
  background: var(--surface);
}

.bound-object {
  display: flex;
  align-items: center;
  gap: 9px;
  min-width: 0;
}

.bound-icon {
  width: 32px;
  height: 32px;
  flex: none;
  display: grid;
  place-items: center;
  border-radius: 9px;
  background: var(--brand-50);
  border: 1px solid rgba(96, 165, 250, 0.26);
  color: var(--brand-600);
}

.bound-info {
  min-width: 0;
}

.bound-line {
  display: flex;
  align-items: center;
  gap: 4px;
  min-width: 0;
}

.bound-label {
  font-size: 12.5px;
  color: var(--ink-500);
  white-space: nowrap;
}

.bound-name {
  font-size: 14px;
  font-weight: 700;
  color: var(--ink-900);
  letter-spacing: 0.01em;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.bound-live {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  margin-left: 5px;
  height: 19px;
  padding: 0 6px;
  border-radius: 99px;
  background: var(--green-50);
  color: var(--green-600);
  font-size: 9.5px;
  font-weight: 600;
  white-space: nowrap;
}

.bound-live .dot {
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background: #34d399;
}

.bound-sub {
  margin-top: 1px;
  font-size: 10.8px;
  color: var(--ink-500);
  line-height: 1.45;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.head-actions {
  flex: none;
  display: flex;
  align-items: center;
  gap: 5px;
}

.switch-btn,
.clear-btn,
.detail-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  height: 30px;
  padding: 0 9px;
  border-radius: 8px;
  font-size: 11.8px;
  font-weight: 500;
  white-space: nowrap;
  transition: background 0.14s, color 0.14s, border-color 0.14s, opacity 0.14s;
}

.switch-btn,
.detail-btn {
  border: 1px solid var(--line-strong);
  background: #101b30;
  color: var(--ink-700);
}

.switch-btn:hover,
.detail-btn:hover {
  border-color: rgba(96, 165, 250, 0.45);
  background: var(--brand-50);
  color: var(--brand-700);
}

.detail-btn.active {
  border-color: rgba(96, 165, 250, 0.48);
  background: var(--brand-50);
  color: var(--brand-700);
}

.detail-btn svg {
  color: var(--brand-600);
}

.detail-dot {
  width: 6px;
  height: 6px;
  margin-left: 1px;
  border-radius: 50%;
  background: var(--amber);
  box-shadow: 0 0 0 2.5px rgba(251, 191, 36, 0.18);
  animation: detailDotPulse 1.8s ease-in-out infinite;
}

@keyframes detailDotPulse {
  0%,
  100% {
    opacity: 1;
    transform: scale(1);
  }
  50% {
    opacity: 0.45;
    transform: scale(0.8);
  }
}

.clear-btn {
  color: var(--ink-500);
}

.clear-btn:hover:not(:disabled) {
  background: var(--red-50);
  color: var(--red);
}

.clear-btn:disabled {
  opacity: 0.42;
}

/* ---------- 对话滚动区 ---------- */
.chat-scroll {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 12px 16px 6px;
  background:
    radial-gradient(560px 220px at 100% 0%, rgba(59, 130, 246, 0.08), transparent 70%),
    var(--surface);
}

.date-divider {
  display: flex;
  align-items: center;
  gap: 9px;
  margin-bottom: 12px;
}

.dd-line {
  flex: 1;
  height: 1px;
  background: linear-gradient(90deg, transparent, var(--line-soft));
}

.dd-line:last-child {
  background: linear-gradient(90deg, var(--line-soft), transparent);
}

.dd-text {
  flex: none;
  font-size: 10.5px;
  color: var(--ink-400);
  letter-spacing: 0.02em;
  white-space: nowrap;
}

.msg-flow {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

/* ---------- 空会话 ---------- */
.chat-empty {
  min-height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 18px 10px 22px;
  animation: fadeUp 0.28s ease both;
}

.empty-orb {
  width: 50px;
  height: 50px;
  display: grid;
  place-items: center;
  border-radius: 15px;
  color: #fff;
  background: linear-gradient(140deg, #5aa2ff 0%, #3b7cf0 52%, #255ed6 100%);
  box-shadow: 0 14px 28px -12px rgba(47, 118, 240, 0.72), inset 0 1px 0 rgba(255, 255, 255, 0.3);
  margin-bottom: 12px;
}

.chat-empty h2 {
  font-size: 18px;
  font-weight: 700;
  color: var(--ink-900);
  letter-spacing: 0.01em;
}

.empty-desc {
  max-width: 430px;
  margin-top: 6px;
  font-size: 12.5px;
  line-height: 1.7;
  color: var(--ink-500);
}

.empty-desc strong {
  color: var(--ink-800);
  font-weight: 600;
}

.suggest-grid {
  width: 100%;
  max-width: 500px;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
  margin-top: 16px;
}

.suggest-card {
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 10px 10px;
  border-radius: 12px;
  border: 1px solid #22324c;
  background: #101b30;
  text-align: left;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.25);
  transition: border-color 0.15s, box-shadow 0.15s, transform 0.15s, background 0.15s;
}

.suggest-card:hover {
  border-color: rgba(96, 165, 250, 0.45);
  background: #12203a;
  box-shadow: 0 10px 22px -16px rgba(0, 0, 0, 0.7);
  transform: translateY(-1px);
}

.sg-icon {
  width: 32px;
  height: 32px;
  flex: none;
  display: grid;
  place-items: center;
  border-radius: 9px;
}

.sg-icon.tone-blue {
  background: var(--blue-50);
  color: var(--blue);
}

.sg-icon.tone-orange {
  background: var(--brand-50);
  color: var(--brand-600);
}

.sg-icon.tone-violet {
  background: var(--violet-50);
  color: var(--violet);
}

.sg-icon.tone-red {
  background: var(--red-50);
  color: var(--red);
}

.sg-body {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 1px;
}

.sg-body strong {
  font-size: 12.5px;
  font-weight: 600;
  color: var(--ink-900);
}

.sg-body span {
  font-size: 10.8px;
  color: var(--ink-500);
  line-height: 1.45;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.sg-arrow {
  flex: none;
  color: var(--ink-300);
  transition: color 0.15s, transform 0.15s;
}

.suggest-card:hover .sg-arrow {
  color: var(--brand);
  transform: translate(1px, -1px);
}

.empty-foot {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  margin-top: 15px;
  font-size: 10.5px;
  color: var(--ink-400);
}

/* ---------- 快捷指令 ---------- */
.quick-row {
  flex: none;
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 8px 15px 4px;
  border-top: 1px solid var(--line-soft);
  min-width: 0;
}

.qr-label {
  flex: none;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 10.8px;
  font-weight: 600;
  color: var(--ink-500);
  white-space: nowrap;
}

.qr-label svg {
  color: var(--brand);
}

.qr-chips {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 5px;
  flex-wrap: nowrap;
  overflow-x: auto;
  padding: 1px 1px 2px;
  scrollbar-width: none;
}

.qr-chips::-webkit-scrollbar {
  display: none;
}

.quick-chip {
  flex: none;
  display: inline-flex;
  align-items: center;
  height: 28px;
  border-radius: 8px;
  border: 1px solid #22324c;
  background: #101b30;
  transition: border-color 0.15s, background 0.15s, box-shadow 0.15s;
}

.quick-chip:hover {
  border-color: rgba(96, 165, 250, 0.45);
  background: #12203a;
  box-shadow: 0 6px 14px -10px rgba(0, 0, 0, 0.7);
}

.quick-chip.favorited {
  border-color: rgba(96, 165, 250, 0.4);
  background: linear-gradient(180deg, rgba(59, 130, 246, 0.16) 0%, rgba(59, 130, 246, 0.08) 100%);
}

.quick-chip.disabled {
  opacity: 0.55;
}

.qc-main {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  height: 100%;
  padding: 0 4px 0 8px;
  color: var(--ink-700);
  font-size: 11.6px;
  font-weight: 500;
  white-space: nowrap;
}

.quick-chip:hover .qc-main:not(:disabled) {
  color: var(--ink-900);
}

.qc-main svg {
  color: var(--ink-500);
}

.quick-chip.favorited .qc-main svg {
  color: var(--brand-600);
}

.qc-star {
  width: 22px;
  height: 100%;
  display: grid;
  place-items: center;
  padding-right: 3px;
  color: var(--ink-300);
  transition: color 0.14s, transform 0.14s;
}

.qc-star:hover {
  color: #fbbf24;
  transform: scale(1.1);
}

.qc-star.active {
  color: #fbbf24;
}
</style>
