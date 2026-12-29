<script setup>
import { onMounted, onBeforeUnmount } from 'vue'
import { X, Check, ArrowLeftRight, ShieldCheck } from 'lucide-vue-next'

const props = defineProps({
  customers: { type: Array, required: true },
  activeId: { type: String, required: true },
})
const emit = defineEmits(['select', 'close'])

function onKeydown(event) {
  if (event.key === 'Escape') emit('close')
}

onMounted(() => window.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown))
</script>

<template>
  <Teleport to="body">
    <div class="modal-overlay" role="presentation" @click.self="emit('close')">
      <section class="modal-card" role="dialog" aria-modal="true" aria-labelledby="switch-customer-title">
        <header class="modal-head">
          <div class="mh-left">
            <span class="mh-icon"><ArrowLeftRight :size="16" /></span>
            <div>
              <h2 id="switch-customer-title">切换业务对象</h2>
              <p>切换后，AI 将基于所选客户的 360 数据与知识库回答</p>
            </div>
          </div>
          <button type="button" class="modal-close" aria-label="关闭" @click="emit('close')">
            <X :size="16" />
          </button>
        </header>

        <div class="modal-list">
          <button
            v-for="item in props.customers"
            :key="item.id"
            type="button"
            class="switch-item"
            :class="{ active: item.id === props.activeId }"
            @click="emit('select', item.id)"
          >
            <span class="si-avatar" :style="{ background: item.theme.bg, color: item.theme.fg }">
              {{ item.logo }}
            </span>
            <span class="si-main">
              <span class="si-top">
                <strong>{{ item.name }}</strong>
                <span class="si-tags">
                  <span v-for="tag in item.listTags" :key="tag.label" class="si-tag" :class="`tone-${tag.tone}`">
                    {{ tag.label }}
                  </span>
                </span>
              </span>
              <span class="si-meta">{{ item.industry }} · {{ item.grade }} · 负责人 {{ item.owner }}</span>
            </span>
            <span v-if="item.id === props.activeId" class="si-current">
              <Check :size="12" :stroke-width="2.6" />
              当前
            </span>
            <span v-else class="si-switch">切换</span>
          </button>
        </div>

        <footer class="modal-foot">
          <ShieldCheck :size="13" />
          数据权限随业务对象自动校验，敏感字段已脱敏
        </footer>
      </section>
    </div>
  </Teleport>
</template>

<style scoped>
.modal-overlay {
  position: fixed;
  inset: 0;
  z-index: 1000;
  display: grid;
  place-items: center;
  padding: 24px;
  background: rgba(2, 6, 15, 0.68);
  backdrop-filter: blur(4px);
  animation: overlayIn 0.16s ease;
}

@keyframes overlayIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

.modal-card {
  width: 470px;
  max-width: 100%;
  background: #0e1a2e;
  border-radius: 17px;
  border: 1px solid #263755;
  box-shadow: 0 34px 80px -20px rgba(0, 0, 0, 0.78), 0 0 0 1px rgba(96, 165, 250, 0.06);
  overflow: hidden;
  animation: modalIn 0.2s cubic-bezier(0.2, 0.8, 0.2, 1);
}

.modal-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  padding: 17px 18px 13px;
}

.mh-left {
  display: flex;
  align-items: flex-start;
  gap: 10px;
}

.mh-icon {
  width: 32px;
  height: 32px;
  flex: none;
  display: grid;
  place-items: center;
  border-radius: 9px;
  background: var(--brand-50);
  color: var(--brand-600);
}

.modal-head h2 {
  font-size: 15.5px;
  font-weight: 700;
  color: var(--ink-900);
  line-height: 1.35;
}

.modal-head p {
  margin-top: 2px;
  font-size: 11.8px;
  color: var(--ink-500);
  line-height: 1.5;
}

.modal-close {
  width: 28px;
  height: 28px;
  flex: none;
  display: grid;
  place-items: center;
  border-radius: 8px;
  color: var(--ink-400);
  transition: background 0.14s, color 0.14s;
}

.modal-close:hover {
  background: #16233a;
  color: var(--ink-900);
}

.modal-list {
  padding: 2px 12px 12px;
  display: flex;
  flex-direction: column;
  gap: 6px;
  max-height: 430px;
  overflow-y: auto;
}

.switch-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px;
  border-radius: 11px;
  border: 1px solid #1b2a43;
  background: #0b1527;
  text-align: left;
  transition: border-color 0.15s, background 0.15s, box-shadow 0.15s;
}

.switch-item:hover {
  border-color: rgba(96, 165, 250, 0.42);
  background: #0f1c33;
}

.switch-item.active {
  border-color: rgba(96, 165, 250, 0.5);
  background: rgba(59, 130, 246, 0.12);
  box-shadow: 0 6px 16px -12px rgba(0, 0, 0, 0.7);
}

.si-avatar {
  width: 36px;
  height: 36px;
  flex: none;
  display: grid;
  place-items: center;
  border-radius: 10px;
  font-size: 14px;
  font-weight: 700;
}

.si-main {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.si-top {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}

.si-top strong {
  font-size: 13px;
  font-weight: 600;
  color: var(--ink-900);
}

.si-tags {
  display: inline-flex;
  gap: 3px;
}

.si-tag {
  display: inline-flex;
  align-items: center;
  height: 17px;
  padding: 0 5px;
  border-radius: 4px;
  font-size: 9.5px;
  font-weight: 600;
  line-height: 1;
}

.tone-blue {
  background: var(--blue-50);
  color: var(--blue);
}

.tone-red {
  background: var(--red-50);
  color: var(--red);
}

.tone-amber {
  background: var(--amber-50);
  color: var(--amber);
}

.tone-violet {
  background: var(--violet-50);
  color: var(--violet);
}

.tone-green {
  background: var(--green-50);
  color: var(--green);
}

.si-meta {
  font-size: 11px;
  color: var(--ink-500);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.si-current {
  flex: none;
  display: inline-flex;
  align-items: center;
  gap: 3px;
  height: 24px;
  padding: 0 8px;
  border-radius: 99px;
  background: #101b30;
  border: 1px solid rgba(96, 165, 250, 0.42);
  color: var(--brand-700);
  font-size: 10.5px;
  font-weight: 600;
}

.si-switch {
  flex: none;
  padding: 0 6px;
  font-size: 11px;
  font-weight: 500;
  color: var(--ink-400);
  transition: color 0.15s;
}

.switch-item:hover .si-switch {
  color: var(--brand-600);
}

.modal-foot {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 10px 18px;
  background: #0a1324;
  border-top: 1px solid var(--line-soft);
  color: var(--ink-500);
  font-size: 11px;
}

.modal-foot svg {
  color: var(--green);
}
</style>
