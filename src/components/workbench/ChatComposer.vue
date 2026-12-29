<script setup>
import { ref, computed, watch, onBeforeUnmount, nextTick } from 'vue'
import {
  Paperclip,
  Image as ImageIcon,
  Cpu,
  ChevronDown,
  Check,
  X,
  Square,
  SendHorizontal,
} from 'lucide-vue-next'
import { useClickOutside } from '@/composables/useClickOutside'
import { formatSeconds } from '@/utils/workbench'

const props = defineProps({
  customer: { type: Object, required: true },
  session: { type: Object, required: true },
  models: { type: Array, required: true },
  modelValue: { type: String, required: true },
})
const emit = defineEmits(['send', 'stop', 'notice', 'update:modelValue'])

const MOCK_FILE = { name: 'Q4交付计划.pdf', size: '1.2 MB', type: 'file' }
const MOCK_IMAGE = { name: '现场验收照片.png', size: '860 KB', type: 'image' }

const draft = ref('')
const textareaRef = ref(null)
const attachments = ref([])
const selectedModelId = computed(() => props.modelValue)
const modelOpen = ref(false)
const modelWrap = ref(null)

const selectedModel = computed(
  () => props.models.find((model) => model.id === selectedModelId.value) || props.models[0],
)

const canSend = computed(() => draft.value.trim().length > 0 && !props.session.generating)

useClickOutside(modelWrap, () => {
  modelOpen.value = false
})

/* ---------- Token / 延迟实时计时 ---------- */
const clock = ref(Date.now())
let ticker = null

function stopTicker() {
  if (ticker) {
    clearInterval(ticker)
    ticker = null
  }
}

watch(
  () => props.session.generating,
  (isRunning) => {
    stopTicker()
    if (isRunning) {
      clock.value = Date.now()
      ticker = setInterval(() => {
        clock.value = Date.now()
      }, 100)
    }
  },
  { immediate: true },
)

onBeforeUnmount(stopTicker)

const liveLatency = computed(() => {
  if (props.session.generating && props.session.runStartedAt) {
    return Math.max(0, clock.value - props.session.runStartedAt)
  }
  return props.session.usage.latencyMs
})

const usageText = computed(() => {
  const usage = props.session.usage
  if (!usage.tokens) return '就绪 · 0 tokens'
  const tokens = usage.tokens.toLocaleString('en-US')
  if (props.session.generating) return `${tokens} tokens · ${formatSeconds(liveLatency.value)}`
  return `${tokens} tokens · ${formatSeconds(usage.latencyMs)}`
})

const usageTitle = computed(() => {
  const usage = props.session.usage
  if (!usage.tokens) return 'Token 用量与延迟（Mock）'
  return `Token 用量与延迟（Mock）· 首字延迟 ${formatSeconds(usage.firstTokenMs || 700)} · 本会话模型 ${selectedModel.value.name}`
})

/* ---------- 输入与发送 ---------- */
function autoGrow() {
  const el = textareaRef.value
  if (!el) return
  el.style.height = 'auto'
  el.style.height = `${Math.min(el.scrollHeight, 116)}px`
}

function resetHeight() {
  const el = textareaRef.value
  if (el) el.style.height = 'auto'
}

function submit() {
  if (props.session.generating) return
  const text = draft.value.trim()
  if (!text) return
  emit('send', {
    text,
    modelId: selectedModelId.value,
    attachments: attachments.value.map((item) => ({ ...item })),
  })
  draft.value = ''
  attachments.value = []
  nextTick(resetHeight)
}

function onKeydown(event) {
  if (event.key !== 'Enter' || event.shiftKey || event.isComposing || event.keyCode === 229) return
  event.preventDefault()
  submit()
}

function focusInput() {
  nextTick(() => {
    textareaRef.value?.focus()
  })
}

defineExpose({ focusInput })

watch(
  () => props.customer.id,
  () => {
    draft.value = ''
    attachments.value = []
    modelOpen.value = false
    nextTick(resetHeight)
  },
)

/* ---------- 附件 / 图片（Mock 入口） ---------- */
function addAttachment(type) {
  if (props.session.generating) return
  if (type === 'image' && !selectedModel.value.supports.includes('图片')) {
    emit('notice', {
      message: `当前模型 ${selectedModel.value.name} 不支持图片，请切换至支持图片的模型`,
      tone: 'warning',
    })
    return
  }
  if (attachments.value.some((item) => item.type === type)) {
    emit('notice', { message: '示例附件已添加，可在发送前点击 × 移除', tone: 'info' })
    return
  }
  const source = type === 'image' ? MOCK_IMAGE : MOCK_FILE
  attachments.value.push({ ...source, id: `${type}-${Date.now()}` })
  emit('notice', {
    message: `已添加示例${type === 'image' ? '图片' : '附件'}：${source.name}`,
    tone: 'success',
  })
}

function removeAttachment(id) {
  attachments.value = attachments.value.filter((item) => item.id !== id)
}

/* ---------- 模型选择 ---------- */
function toggleModelMenu() {
  if (props.session.generating) return
  modelOpen.value = !modelOpen.value
}

function chooseModel(model) {
  modelOpen.value = false
  if (model.id === selectedModelId.value) return
  emit('update:modelValue', model.id)
  if (!model.supports.includes('图片') && attachments.value.some((item) => item.type === 'image')) {
    attachments.value = attachments.value.filter((item) => item.type !== 'image')
    emit('notice', {
      message: `已切换为 ${model.name}，该模型不支持图片，图片附件已移除`,
      tone: 'warning',
    })
    return
  }
  emit('notice', {
    message: `已切换模型：${model.name}（支持${model.supports.join(' / ')}）`,
    tone: 'info',
  })
}

const placeholderText = computed(() =>
  props.session.generating
    ? '正在生成回答，可点击「停止生成」中断…'
    : '输入你的问题，或直接使用上方快捷指令…',
)
</script>

<template>
  <div class="composer-wrap">
    <div class="composer" :class="{ generating: session.generating }">
      <div class="composer-bound">
        <span class="cb-left">
          <span class="cb-dot" :class="{ live: session.generating }"></span>
          当前绑定客户：<strong>{{ customer.name }}</strong>
        </span>
        <span class="cb-right">{{ customer.grade }} · 回答将结合客户 360 与知识库</span>
      </div>

      <div v-if="attachments.length" class="attach-row">
        <span v-for="att in attachments" :key="att.id" class="attach-chip" :class="att.type">
          <ImageIcon v-if="att.type === 'image'" :size="12" />
          <Paperclip v-else :size="12" />
          <span class="attach-name">{{ att.name }}</span>
          <small>{{ att.size }}</small>
          <button type="button" aria-label="移除附件" @click="removeAttachment(att.id)">
            <X :size="11" />
          </button>
        </span>
      </div>

      <textarea
        ref="textareaRef"
        v-model="draft"
        class="composer-input"
        rows="1"
        :placeholder="placeholderText"
        :disabled="session.generating"
        aria-label="输入问题"
        @input="autoGrow"
        @keydown="onKeydown"
      ></textarea>

      <div class="composer-toolbar">
        <div class="ct-left">
          <button
            type="button"
            class="tool-icon-btn"
            title="添加附件（Mock）"
            aria-label="添加附件"
            :disabled="session.generating"
            @click="addAttachment('file')"
          >
            <Paperclip :size="15" />
          </button>
          <button
            type="button"
            class="tool-icon-btn"
            title="添加图片（Mock）"
            aria-label="添加图片"
            :disabled="session.generating"
            @click="addAttachment('image')"
          >
            <ImageIcon :size="15" />
          </button>

          <span class="ct-divider"></span>

          <div ref="modelWrap" class="model-select">
            <button
              type="button"
              class="model-trigger"
              :class="{ open: modelOpen }"
              :disabled="session.generating"
              aria-haspopup="listbox"
              :aria-expanded="modelOpen"
              @click="toggleModelMenu"
            >
              <Cpu :size="14" class="mt-cpu" />
              <span class="mt-name">{{ selectedModel.name }}</span>
              <span class="mt-tags">
                <span v-for="tag in selectedModel.supports" :key="tag">{{ tag }}</span>
              </span>
              <ChevronDown :size="13" class="mt-chev" :class="{ rotated: modelOpen }" />
            </button>

            <Transition name="pop">
              <div v-if="modelOpen" class="model-menu" role="listbox" aria-label="选择模型">
                <div class="mm-head">
                  <span>选择模型</span>
                  <small>Mock 模型列表</small>
                </div>
                <button
                  v-for="model in models"
                  :key="model.id"
                  type="button"
                  class="model-option"
                  :class="{ active: model.id === selectedModelId }"
                  role="option"
                  :aria-selected="model.id === selectedModelId"
                  @click="chooseModel(model)"
                >
                  <span class="mo-icon"><Cpu :size="15" /></span>
                  <span class="mo-main">
                    <span class="mo-line">
                      <strong>{{ model.name }}</strong>
                      <span class="mo-badge">{{ model.badge }}</span>
                      <span class="mo-ctx">{{ model.context }}</span>
                      <Check v-if="model.id === selectedModelId" :size="14" class="mo-check" />
                    </span>
                    <span class="mo-desc">{{ model.desc }}</span>
                    <span class="mo-supports">
                      <span class="sup-tag">
                        <Paperclip :size="10" />
                        支持附件
                      </span>
                      <span v-if="model.supports.includes('图片')" class="sup-tag">
                        <ImageIcon :size="10" />
                        支持图片
                      </span>
                      <span v-else class="sup-tag off">不支持图片</span>
                    </span>
                  </span>
                </button>
                <div class="mm-foot">切换模型不会清空当前对话内容</div>
              </div>
            </Transition>
          </div>
        </div>

        <div class="ct-right">
          <span class="usage-status" :class="{ live: session.generating }" :title="usageTitle">
            <span class="usage-dot"></span>
            <span class="usage-text">{{ usageText }}</span>
          </span>
          <button
            type="button"
            class="stop-btn"
            :class="{ active: session.generating }"
            :disabled="!session.generating"
            @click="emit('stop')"
          >
            <Square :size="10" fill="currentColor" />
            停止生成
          </button>
          <button type="button" class="send-btn" :disabled="!canSend" @click="submit">
            <SendHorizontal :size="14" />
            发送
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.composer-wrap {
  flex: none;
  padding: 8px 15px 12px;
  background: linear-gradient(180deg, rgba(13, 23, 42, 0) 0%, #0d172a 24%);
}

.composer {
  position: relative;
  padding: 9px 10px 8px 12px;
  border-radius: 14px;
  border: 1px solid #22324d;
  background: #0f1b30;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.3), 0 14px 30px -20px rgba(0, 0, 0, 0.62);
  transition: border-color 0.16s, box-shadow 0.16s;
}

.composer:focus-within {
  border-color: rgba(96, 165, 250, 0.62);
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.14), 0 14px 30px -20px rgba(0, 0, 0, 0.62);
}

.composer.generating {
  border-color: rgba(96, 165, 250, 0.36);
  background: #0e1a2f;
}

.composer-bound {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  min-width: 0;
}

.cb-left {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 11.3px;
  color: var(--ink-500);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.cb-left strong {
  color: var(--ink-800);
  font-weight: 600;
}

.cb-dot {
  width: 6px;
  height: 6px;
  flex: none;
  margin-right: 2px;
  border-radius: 50%;
  background: #34d399;
  box-shadow: 0 0 0 2.5px rgba(52, 211, 153, 0.18);
}

.cb-dot.live {
  background: var(--brand-600);
  box-shadow: 0 0 0 2.5px rgba(96, 165, 250, 0.2);
  animation: pulseDot 1s ease-in-out infinite;
}

.cb-right {
  font-size: 10.5px;
  color: var(--ink-400);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.attach-row {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
  margin-top: 7px;
}

.attach-chip {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  height: 24px;
  padding: 0 4px 0 7px;
  border-radius: 7px;
  border: 1px solid var(--line);
  background: #0b1527;
  color: var(--ink-700);
  font-size: 11px;
  max-width: 240px;
}

.attach-chip.image {
  background: rgba(167, 139, 250, 0.14);
  border-color: rgba(167, 139, 250, 0.32);
  color: #c4b5fd;
}

.attach-name {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.attach-chip small {
  flex: none;
  color: var(--ink-400);
  font-size: 10px;
}

.attach-chip button {
  flex: none;
  width: 17px;
  height: 17px;
  display: grid;
  place-items: center;
  border-radius: 4px;
  color: var(--ink-400);
}

.attach-chip button:hover {
  background: rgba(255, 255, 255, 0.09);
  color: var(--ink-900);
}

.composer-input {
  display: block;
  width: 100%;
  min-height: 42px;
  max-height: 116px;
  margin-top: 4px;
  padding: 3px 2px 2px;
  border: 0;
  outline: none;
  resize: none;
  background: transparent;
  font-size: 13.3px;
  line-height: 1.65;
  color: var(--ink-900);
  overflow-y: auto;
}

.composer-input::placeholder {
  color: var(--ink-400);
}

.composer-input:disabled {
  cursor: default;
  color: var(--ink-500);
}

.composer-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  margin-top: 2px;
}

.ct-left {
  display: flex;
  align-items: center;
  gap: 3px;
  min-width: 0;
}

.tool-icon-btn {
  width: 28px;
  height: 28px;
  flex: none;
  display: grid;
  place-items: center;
  border-radius: 8px;
  color: var(--ink-500);
  transition: background 0.14s, color 0.14s;
}

.tool-icon-btn:hover:not(:disabled) {
  background: #16233a;
  color: var(--ink-900);
}

.tool-icon-btn:disabled {
  opacity: 0.45;
}

.ct-divider {
  width: 1px;
  height: 15px;
  margin: 0 3px;
  background: var(--line);
  flex: none;
}

/* ---------- 模型选择 ---------- */
.model-select {
  position: relative;
  min-width: 0;
}

.model-trigger {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 28px;
  padding: 0 7px;
  border-radius: 8px;
  border: 1px solid transparent;
  color: var(--ink-700);
  transition: background 0.14s, border-color 0.14s;
  max-width: 100%;
}

.model-trigger:hover:not(:disabled),
.model-trigger.open {
  background: #15233a;
  border-color: var(--line);
}

.model-trigger:disabled {
  opacity: 0.6;
}

.mt-cpu {
  flex: none;
  color: var(--brand-600);
}

.mt-name {
  font-size: 11.8px;
  font-weight: 600;
  color: var(--ink-800);
  white-space: nowrap;
}

.mt-tags {
  display: inline-flex;
  gap: 2px;
}

.mt-tags span {
  display: inline-flex;
  align-items: center;
  height: 16px;
  padding: 0 4px;
  border-radius: 4px;
  background: #182640;
  color: var(--ink-500);
  font-size: 9px;
  font-weight: 500;
  line-height: 1;
  white-space: nowrap;
}

.mt-chev {
  flex: none;
  color: var(--ink-400);
  transition: transform 0.18s ease;
}

.mt-chev.rotated {
  transform: rotate(180deg);
}

.model-menu {
  position: absolute;
  left: -36px;
  bottom: calc(100% + 9px);
  z-index: 60;
  width: 318px;
  padding: 6px;
  border-radius: 13px;
  border: 1px solid #263755;
  background: #111d33;
  box-shadow: var(--shadow-pop);
  transform-origin: bottom left;
}

.mm-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 4px 7px 6px;
}

.mm-head span {
  font-size: 11px;
  font-weight: 700;
  color: var(--ink-500);
  letter-spacing: 0.03em;
}

.mm-head small {
  font-size: 10px;
  color: var(--ink-400);
}

.model-option {
  width: 100%;
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: 8px 7px;
  border-radius: 9px;
  text-align: left;
  transition: background 0.14s;
}

.model-option:hover {
  background: #17243c;
}

.model-option.active {
  background: var(--brand-50);
}

.mo-icon {
  width: 28px;
  height: 28px;
  flex: none;
  display: grid;
  place-items: center;
  border-radius: 8px;
  background: #0b1527;
  border: 1px solid var(--line-soft);
  color: var(--ink-500);
  margin-top: 1px;
}

.model-option.active .mo-icon {
  background: var(--brand-100);
  border-color: rgba(96, 165, 250, 0.3);
  color: #bfdbfe;
}

.mo-main {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.mo-line {
  display: flex;
  align-items: center;
  gap: 5px;
  min-width: 0;
}

.mo-line strong {
  font-size: 12.5px;
  font-weight: 700;
  color: var(--ink-900);
  white-space: nowrap;
}

.mo-badge {
  display: inline-flex;
  align-items: center;
  height: 17px;
  padding: 0 5px;
  border-radius: 4px;
  background: #1a2942;
  color: var(--ink-500);
  font-size: 9.5px;
  font-weight: 600;
  white-space: nowrap;
}

.model-option.active .mo-badge {
  background: rgba(96, 165, 250, 0.26);
  color: #bfdbfe;
}

.mo-ctx {
  font-family: var(--font-mono);
  font-size: 9.5px;
  color: var(--ink-400);
  white-space: nowrap;
}

.mo-check {
  margin-left: auto;
  flex: none;
  color: var(--brand);
}

.mo-desc {
  font-size: 11px;
  color: var(--ink-500);
  line-height: 1.45;
}

.mo-supports {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  margin-top: 3px;
}

.sup-tag {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  height: 18px;
  padding: 0 5px;
  border-radius: 5px;
  background: rgba(52, 211, 153, 0.12);
  color: var(--green);
  font-size: 9.5px;
  font-weight: 600;
  line-height: 1;
}

.sup-tag.off {
  background: #16233a;
  color: var(--ink-400);
}

.mm-foot {
  padding: 7px 7px 3px;
  margin-top: 3px;
  border-top: 1px solid var(--line-soft);
  font-size: 10px;
  color: var(--ink-400);
}

/* ---------- 右侧：状态 + 操作 ---------- */
.ct-right {
  display: flex;
  align-items: center;
  gap: 5px;
  flex: none;
}

.usage-status {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  height: 26px;
  padding: 0 4px;
  color: var(--ink-500);
  font-family: var(--font-mono);
  font-size: 10px;
  white-space: nowrap;
}

.usage-dot {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: #34d399;
}

.usage-status.live {
  color: var(--brand-700);
}

.usage-status.live .usage-dot {
  background: var(--brand);
  animation: pulseDot 1s ease-in-out infinite;
}

.stop-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  height: 31px;
  padding: 0 9px;
  border-radius: 9px;
  border: 1px solid #22324d;
  background: #0e192d;
  color: var(--ink-400);
  font-size: 11.5px;
  font-weight: 500;
  white-space: nowrap;
  transition: background 0.15s, border-color 0.15s, color 0.15s;
}

.stop-btn:disabled {
  cursor: not-allowed;
  background: #0b1527;
}

.stop-btn.active {
  border-color: rgba(248, 113, 113, 0.4);
  background: var(--red-50);
  color: var(--red);
}

.stop-btn.active:hover {
  background: rgba(248, 113, 113, 0.19);
  border-color: rgba(248, 113, 113, 0.56);
}

.send-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  height: 31px;
  padding: 0 11px;
  border-radius: 9px;
  background: linear-gradient(135deg, #4f94ff 0%, #3379f0 55%, #2362d8 100%);
  color: #fff;
  font-size: 12px;
  font-weight: 600;
  white-space: nowrap;
  box-shadow: 0 6px 14px -8px rgba(47, 118, 240, 0.7), inset 0 1px 0 rgba(255, 255, 255, 0.24);
  transition: filter 0.15s, transform 0.15s, opacity 0.15s, box-shadow 0.15s;
}

.send-btn:hover:not(:disabled) {
  filter: brightness(1.04);
  transform: translateY(-1px);
}

.send-btn:active:not(:disabled) {
  transform: translateY(0);
}

.send-btn:disabled {
  opacity: 0.42;
  box-shadow: none;
}

.pop-enter-active,
.pop-leave-active {
  transition: opacity 0.15s ease, transform 0.15s ease;
}

.pop-enter-from,
.pop-leave-to {
  opacity: 0;
  transform: translateY(5px) scale(0.985);
}

@media (max-width: 1380px) {
  .mt-tags {
    display: none;
  }

  .usage-text {
    font-size: 9.5px;
  }
}
</style>
