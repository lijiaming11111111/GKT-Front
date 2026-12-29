<script setup>
// ============================================================
// components/AiChat.vue —— AI 对话组件
// 只负责：显示输入框、接收用户输入、调用 api/ai.js 里的 getChat()、显示回答。
// 网络请求的细节都放在 src/api 里，这里不用写 axios。
// ============================================================

// ref 用来创建响应式变量：普通变量改了页面不会变，ref 改了页面会自动刷新
import { ref } from 'vue'

// AI 对话接口
import { getChat } from '@/api/ai.js'

// 输入框内容，作为 /ai/chat 的 message 字段发出去
const message = ref('')

// id 是 /ai/chat 的可选参数，先留空
const id = ref('')

// AI 回答的内容（接口返回的 data.answer）
const answer = ref('')

// 最近一次发送的问题，用来在页面上显示用户的消息气泡
const lastQuestion = ref('')

// 对话出错时的提示文字
const chatTip = ref('')

// 是否正在等待后端回复（防重复发送，同时显示"正在思考…"）
const sending = ref(false)

async function chat() {
  // 正在等回复中就忽略，避免重复提交
  if (sending.value) return

  // 没填内容就提示，不发请求
  if (!message.value.trim()) {
    chatTip.value = '请输入对话内容'
    return
  }

  const question = message.value

  try {
    sending.value = true
    chatTip.value = ''
    // 先把问题显示出来，AI 的回答区先清空等待新回复
    lastQuestion.value = question
    answer.value = ''

    // 调用 api 里的对话函数，等待后端返回 AI 的回答
    answer.value = await getChat(id.value, question)
    // 发送成功后清空输入框
    message.value = ''
  } catch (error) {
    chatTip.value = `对话失败：${error.message}`
    console.error(error)
  } finally {
    sending.value = false
  }
}
</script>

<template>
  <section class="chat-card">
    <!-- 卡片头部：标题 + 说明 -->
    <header class="chat-header">
      <div class="title-row">
        <span class="title-bar"></span>
        <h2 class="page-title">AI 对话</h2>
      </div>
      <p class="chat-subtitle">输入您的问题，智能助手会给出解答</p>
    </header>

    <!-- 消息区域 -->
    <div class="chat-body">
      <!-- 还没有开始对话时的引导提示 -->
      <div v-if="!lastQuestion && !sending" class="chat-empty">
        <div class="empty-icon">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
          </svg>
        </div>
        <p class="empty-title">开始一段 AI 对话</p>
        <p class="empty-sub">在下方输入问题，按 Enter 或点击发送</p>
      </div>

      <template v-else>
        <!-- 用户的问题气泡（靠右） -->
        <div v-if="lastQuestion" class="msg msg-user">
          <div class="bubble">{{ lastQuestion }}</div>
        </div>

        <!-- AI 的回答气泡（靠左）；等待回复时显示"正在思考…" -->
        <div v-if="sending || answer" class="msg msg-ai">
          <div class="ai-avatar">AI</div>
          <div class="bubble" :class="{ thinking: sending }">
            {{ sending ? '正在思考…' : answer }}
          </div>
        </div>
      </template>

      <!-- 出错提示；chatTip 为空时不显示 -->
      <p v-if="chatTip" class="chat-tip">{{ chatTip }}</p>
    </div>

    <!-- 底部输入区 -->
    <footer class="chat-composer">
      <input
        v-model="message"
        class="chat-input"
        placeholder="输入对话内容，按 Enter 发送"
        @keyup.enter="chat"
      />
      <button class="chat-btn" :disabled="sending" @click="chat">
        {{ sending ? '发送中...' : '发送' }}
      </button>
    </footer>
  </section>
</template>

<style scoped>
/* ---------- 卡片外框 ---------- */
.chat-card {
  flex: 1;              /* 占满内容区剩余高度 */
  min-height: 0;
  display: flex;
  flex-direction: column;
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 14px;
  box-shadow:
    0 1px 3px rgba(15, 23, 42, 0.05),
    0 8px 24px -12px rgba(15, 23, 42, 0.1);
  overflow: hidden;
}

/* ---------- 卡片头部 ---------- */
.chat-header {
  padding: 20px 24px 16px;
  border-bottom: 1px solid #eef2f7;
}

.title-row {
  display: flex;
  align-items: center;
  gap: 10px;
}

/* 标题前的蓝色竖条 */
.title-bar {
  width: 4px;
  height: 18px;
  border-radius: 2px;
  background: linear-gradient(180deg, #3b82f6, #1d4ed8);
}

.page-title {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  color: #0f172a;
}

.chat-subtitle {
  margin: 6px 0 0 14px;
  font-size: 13px;
  color: #94a3b8;
}

/* ---------- 消息区域 ---------- */
.chat-body {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  background: #f8fafc;
}

/* 空状态引导 */
.chat-empty {
  margin: auto;
  text-align: center;
  color: #94a3b8;
}

.empty-icon {
  width: 56px;
  height: 56px;
  margin: 0 auto 14px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #3b82f6;
  background: #eff6ff;
}

.empty-icon svg {
  width: 26px;
  height: 26px;
}

.empty-title {
  margin: 0 0 6px;
  font-size: 15px;
  font-weight: 500;
  color: #475569;
}

.empty-sub {
  margin: 0;
  font-size: 13px;
  color: #94a3b8;
}

/* 消息气泡通用 */
.msg {
  display: flex;
  max-width: 78%;
}

.bubble {
  padding: 10px 14px;
  font-size: 14px;
  line-height: 1.6;
  white-space: pre-wrap;
  word-break: break-word;
}

/* 用户消息：靠右，蓝色渐变气泡 */
.msg-user {
  align-self: flex-end;
}

.msg-user .bubble {
  background: linear-gradient(135deg, #2b6fe4 0%, #1a4fc0 100%);
  color: #fff;
  border-radius: 14px 14px 4px 14px;
  box-shadow: 0 4px 12px -4px rgba(37, 99, 235, 0.45);
}

/* AI 消息：靠左，带小头像和白色气泡 */
.msg-ai {
  align-self: flex-start;
  align-items: flex-start;
  gap: 10px;
}

.ai-avatar {
  flex-shrink: 0;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 11px;
  font-weight: 600;
  color: #fff;
  background: linear-gradient(135deg, #1e3a8a 0%, #3b82f6 100%);
  box-shadow: 0 2px 6px rgba(30, 58, 138, 0.3);
}

.msg-ai .bubble {
  margin-top: 1px;
  background: #fff;
  color: #1e293b;
  border: 1px solid #e2e8f0;
  border-radius: 4px 14px 14px 14px;
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
}

.msg-ai .bubble.thinking {
  color: #64748b;
}

/* 出错提示 */
.chat-tip {
  margin: 0;
  padding: 9px 12px;
  border-radius: 8px;
  font-size: 13px;
  color: #b91c1c;
  background: #fef2f2;
  border: 1px solid #fecaca;
  align-self: flex-start;
}

/* ---------- 底部输入区 ---------- */
.chat-composer {
  display: flex;
  gap: 12px;
  padding: 16px 20px;
  border-top: 1px solid #eef2f7;
  background: #fff;
}

.chat-input {
  flex: 1;
  height: 42px;
  padding: 0 14px;
  box-sizing: border-box;
  font-size: 14px;
  color: #0f172a;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  transition: border-color 0.18s, box-shadow 0.18s, background 0.18s;
}

.chat-input::placeholder {
  color: #a3b0c2;
}

.chat-input:focus {
  outline: none;
  background: #fff;
  border-color: #2563eb;
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.15);
}

.chat-btn {
  height: 42px;
  padding: 0 22px;
  font-size: 14px;
  font-weight: 500;
  color: #fff;
  border: none;
  border-radius: 10px;
  background: linear-gradient(135deg, #2b6fe4 0%, #1a4fc0 100%);
  box-shadow: 0 6px 14px -6px rgba(37, 99, 235, 0.55);
  cursor: pointer;
  transition: filter 0.15s, transform 0.15s;
}

.chat-btn:hover:not(:disabled) {
  filter: brightness(1.07);
  transform: translateY(-1px);
}

.chat-btn:active:not(:disabled) {
  transform: translateY(0);
}

.chat-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
  box-shadow: none;
}

.chat-btn:focus-visible {
  outline: none;
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.35);
}
</style>
