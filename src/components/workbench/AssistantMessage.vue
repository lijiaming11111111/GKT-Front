<script setup>
import { computed } from 'vue'
import {
  Sparkles,
  LoaderCircle,
  CheckCircle2,
  CircleStop,
  RotateCcw,
  ThumbsUp,
  ThumbsDown,
} from 'lucide-vue-next'
import AgentTimeline from './AgentTimeline.vue'
import ReplyCard from './ReplyCard.vue'

const props = defineProps({
  message: { type: Object, required: true },
  evidence: { type: Array, default: () => [] },
})
const emit = defineEmits(['cite', 'feedback', 'regenerate', 'notice'])

const activeStep = computed(
  () => props.message.steps?.find((step) => step.status === 'running') || props.message.steps?.[0],
)

const statusText = computed(() => {
  if (props.message.status === 'running') return '正在执行任务'
  if (props.message.status === 'stopped') return '已停止生成'
  return `已完成 · ${props.message.elapsed || '—'}`
})

function onFeedback(value) {
  emit('feedback', value)
}
</script>

<template>
  <div class="msg-assistant">
    <div class="ai-avatar" aria-hidden="true">
      <Sparkles :size="15" :stroke-width="2.2" />
    </div>

    <div class="ai-body">
      <div class="ai-head">
        <span class="ai-name">经营助手</span>
        <span class="model-chip">{{ message.modelName || 'CRM-Pro' }}</span>
        <span class="ai-status" :class="`st-${message.status}`">
          <LoaderCircle v-if="message.status === 'running'" :size="12" class="spin" />
          <CheckCircle2 v-else-if="message.status === 'done'" :size="12" />
          <CircleStop v-else :size="12" />
          {{ statusText }}
        </span>
        <span class="ai-time">{{ message.time }}</span>
      </div>

      <AgentTimeline
        v-if="message.steps && message.steps.length"
        :steps="message.steps"
        :status="message.status"
        :elapsed="message.elapsed"
      />

      <!-- 生成中 -->
      <div v-if="message.status === 'running'" class="thinking-card">
        <span class="thinking-dots" aria-hidden="true"><i></i><i></i><i></i></span>
        <div class="thinking-text">
          <strong>正在{{ activeStep?.label || '生成回答' }}…</strong>
          <span>完成后将自动展示引用依据、工具调用摘要与待确认写操作</span>
        </div>
      </div>

      <!-- 已停止 -->
      <div v-else-if="message.status === 'stopped'" class="stopped-card">
        <CircleStop :size="16" />
        <div class="stopped-text">
          <strong>已停止生成</strong>
          <span>本次任务未完成，右侧引用与工具摘要未更新，你可以重新发起生成。</span>
        </div>
        <button type="button" class="stopped-btn" @click="emit('regenerate')">
          <RotateCcw :size="12" />
          重新生成
        </button>
      </div>

      <!-- 已完成 -->
      <template v-else>
        <ReplyCard
          v-if="message.reply"
          :reply="message.reply"
          :evidence="evidence"
          @cite="emit('cite', $event)"
          @notice="emit('notice', $event)"
        />

        <div class="reply-footer">
          <span class="fb-label">这个回答有帮助吗？</span>
          <button
            type="button"
            class="fb-btn up"
            :class="{ active: message.feedback === 'up' }"
            :aria-pressed="message.feedback === 'up'"
            @click="onFeedback('up')"
          >
            <ThumbsUp :size="13" />
            有用
          </button>
          <button
            type="button"
            class="fb-btn down"
            :class="{ active: message.feedback === 'down' }"
            :aria-pressed="message.feedback === 'down'"
            @click="onFeedback('down')"
          >
            <ThumbsDown :size="13" />
            需改进
          </button>
          <span class="fb-spacer"></span>
          <button type="button" class="regen-link" @click="emit('regenerate')">
            <RotateCcw :size="12" />
            重新生成
          </button>
        </div>
      </template>
    </div>
  </div>
</template>

<style scoped>
.msg-assistant {
  display: flex;
  align-items: flex-start;
  gap: 9px;
  animation: fadeUp 0.24s ease both;
}

.ai-avatar {
  width: 28px;
  height: 28px;
  flex: none;
  display: grid;
  place-items: center;
  border-radius: 9px;
  color: #fff;
  background: linear-gradient(140deg, #5aa2ff 0%, #3b7cf0 52%, #255ed6 100%);
  box-shadow: 0 6px 14px -7px rgba(47, 118, 240, 0.72), inset 0 1px 0 rgba(255, 255, 255, 0.26);
  margin-top: 1px;
}

.ai-body {
  flex: 1;
  min-width: 0;
}

.ai-head {
  display: flex;
  align-items: center;
  gap: 6px;
  min-height: 30px;
  flex-wrap: wrap;
  margin-bottom: 1px;
}

.ai-name {
  font-size: 12.5px;
  font-weight: 700;
  color: var(--ink-900);
}

.model-chip {
  display: inline-flex;
  align-items: center;
  height: 18px;
  padding: 0 5px;
  border-radius: 5px;
  background: #182640;
  border: 1px solid #22324d;
  color: var(--ink-600);
  font-family: var(--font-mono);
  font-size: 9.5px;
  font-weight: 600;
  letter-spacing: 0.01em;
}

.ai-status {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 11px;
  font-weight: 500;
  white-space: nowrap;
}

.ai-status.st-done {
  color: var(--green);
}

.ai-status.st-running {
  color: var(--brand-600);
}

.ai-status.st-stopped {
  color: var(--ink-500);
}

.ai-time {
  margin-left: auto;
  font-size: 10.5px;
  color: var(--ink-400);
}

.thinking-card {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 11px 13px;
  border-radius: 12px;
  border: 1px dashed #24344e;
  background: #0c1629;
}

.thinking-dots {
  flex: none;
  display: inline-flex;
  gap: 3px;
  padding: 7px 9px;
  border-radius: 8px;
  background: var(--brand-50);
  border: 1px solid var(--brand-100);
}

.thinking-dots i {
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background: var(--brand);
  animation: pulseDot 1.1s ease-in-out infinite;
}

.thinking-dots i:nth-child(2) {
  animation-delay: 0.15s;
}

.thinking-dots i:nth-child(3) {
  animation-delay: 0.3s;
}

.thinking-text {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.thinking-text strong {
  font-size: 12.3px;
  font-weight: 600;
  color: var(--ink-800);
}

.thinking-text span {
  font-size: 11px;
  color: var(--ink-500);
  line-height: 1.5;
}

.stopped-card {
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 10px 12px;
  border-radius: 12px;
  border: 1px solid var(--line);
  background: #0c1629;
  color: var(--ink-500);
}

.stopped-card > svg {
  flex: none;
  color: var(--ink-500);
}

.stopped-text {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 1px;
}

.stopped-text strong {
  font-size: 12.3px;
  font-weight: 600;
  color: var(--ink-800);
}

.stopped-text span {
  font-size: 11px;
  color: var(--ink-500);
  line-height: 1.5;
}

.stopped-btn {
  flex: none;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  height: 28px;
  padding: 0 9px;
  border-radius: 8px;
  border: 1px solid var(--line-strong);
  background: #101b30;
  color: var(--ink-700);
  font-size: 11.5px;
  font-weight: 600;
  transition: border-color 0.15s, color 0.15s, background 0.15s;
}

.stopped-btn:hover {
  border-color: rgba(96, 165, 250, 0.42);
  background: var(--brand-50);
  color: var(--brand-700);
}

.reply-footer {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 5px;
  padding: 8px 2px 2px;
}

.fb-label {
  font-size: 11.3px;
  color: var(--ink-500);
  margin-right: 2px;
}

.fb-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  height: 27px;
  padding: 0 9px;
  border-radius: 8px;
  border: 1px solid var(--line);
  background: #101b30;
  color: var(--ink-600);
  font-size: 11.5px;
  font-weight: 500;
  transition: border-color 0.15s, color 0.15s, background 0.15s, box-shadow 0.15s;
}

.fb-btn:hover {
  border-color: var(--line-strong);
  background: #16233a;
  color: var(--ink-900);
}

.fb-btn.up.active {
  border-color: rgba(52, 211, 153, 0.48);
  background: var(--green-50);
  color: var(--green);
  box-shadow: 0 0 0 2px rgba(52, 211, 153, 0.1);
}

.fb-btn.down.active {
  border-color: rgba(251, 191, 36, 0.46);
  background: var(--amber-50);
  color: var(--amber);
  box-shadow: 0 0 0 2px rgba(251, 191, 36, 0.1);
}

.fb-spacer {
  flex: 1;
}

.regen-link {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  height: 27px;
  padding: 0 6px;
  border-radius: 7px;
  font-size: 11.3px;
  font-weight: 500;
  color: var(--ink-500);
  transition: background 0.15s, color 0.15s;
}

.regen-link:hover {
  background: #16233a;
  color: var(--ink-900);
}
</style>
