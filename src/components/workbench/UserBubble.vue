<script setup>
import { Paperclip, Image as ImageIcon } from 'lucide-vue-next'

defineProps({
  message: { type: Object, required: true },
  operator: { type: String, default: '林晓雯' },
})
</script>

<template>
  <div class="msg-user">
    <div class="user-content">
      <div class="user-bubble">
        <div v-if="message.attachments && message.attachments.length" class="bubble-attachments">
          <span v-for="att in message.attachments" :key="att.id" class="bubble-att">
            <ImageIcon v-if="att.type === 'image'" :size="11" />
            <Paperclip v-else :size="11" />
            {{ att.name }}
          </span>
        </div>
        <p>{{ message.text }}</p>
      </div>
      <div class="user-meta">{{ operator }} · {{ message.time }}</div>
    </div>
    <span class="user-avatar" aria-hidden="true">{{ operator.charAt(0).toUpperCase() }}</span>
  </div>
</template>

<style scoped>
.msg-user {
  display: flex;
  align-items: flex-start;
  justify-content: flex-end;
  gap: 8px;
  animation: fadeUp 0.22s ease both;
}

.user-content {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 4px;
  max-width: 80%;
  min-width: 0;
}

.user-bubble {
  padding: 10px 13px;
  border-radius: 14px 14px 4px 14px;
  background: linear-gradient(145deg, #2f6bdc 0%, #2254b8 100%);
  color: #f4f8ff;
  border: 1px solid rgba(147, 197, 253, 0.22);
  box-shadow: 0 10px 22px -14px rgba(0, 0, 0, 0.7), inset 0 1px 0 rgba(255, 255, 255, 0.16);
}

.user-bubble p {
  font-size: 13px;
  line-height: 1.68;
  word-break: break-word;
  white-space: pre-wrap;
}

.bubble-attachments {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
  margin-bottom: 6px;
}

.bubble-att {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 2px 6px;
  border-radius: 5px;
  background: rgba(255, 255, 255, 0.16);
  color: #eaf2ff;
  font-size: 10.5px;
  line-height: 1.5;
}

.user-meta {
  padding-right: 3px;
  font-size: 10.5px;
  color: var(--ink-400);
}

.user-avatar {
  width: 28px;
  height: 28px;
  flex: none;
  display: grid;
  place-items: center;
  border-radius: 50%;
  background: linear-gradient(140deg, #4b8bf5 0%, #2b5fc4 100%);
  color: #f2f7ff;
  font-size: 11.5px;
  font-weight: 700;
  box-shadow: inset 0 0 0 1px rgba(147, 197, 253, 0.28);
  margin-top: 1px;
}
</style>
