<script setup>
import { CheckCircle2, Info, TriangleAlert, CircleAlert, X } from 'lucide-vue-next'
import { useToast } from '@/composables/useToast'

const { toasts, dismiss } = useToast()

const ICONS = {
  success: CheckCircle2,
  info: Info,
  warning: TriangleAlert,
  error: CircleAlert,
}
</script>

<template>
  <Teleport to="body">
    <div class="toast-viewport" aria-live="polite" aria-atomic="false">
      <TransitionGroup name="toast">
        <div v-for="toast in toasts" :key="toast.id" class="toast-item" :class="`tone-${toast.tone}`">
          <component :is="ICONS[toast.tone] || Info" :size="15" :stroke-width="2" class="toast-icon" />
          <span class="toast-text">{{ toast.message }}</span>
          <button type="button" class="toast-close" aria-label="关闭提示" @click="dismiss(toast.id)">
            <X :size="13" />
          </button>
        </div>
      </TransitionGroup>
    </div>
  </Teleport>
</template>

<style scoped>
.toast-viewport {
  position: fixed;
  top: 72px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 2000;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  pointer-events: none;
}

.toast-item {
  pointer-events: auto;
  display: flex;
  align-items: center;
  gap: 8px;
  max-width: 460px;
  padding: 9px 10px 9px 12px;
  background: #142139;
  border: 1px solid #263856;
  border-radius: 11px;
  box-shadow: var(--shadow-pop);
  color: var(--ink-800);
  font-size: 12.5px;
  font-weight: 500;
  line-height: 1.45;
}

.toast-icon {
  flex: none;
}

.tone-success .toast-icon {
  color: var(--green);
}

.tone-info .toast-icon {
  color: var(--blue);
}

.tone-warning .toast-icon {
  color: var(--amber);
}

.tone-error .toast-icon {
  color: var(--red);
}

.toast-text {
  flex: 1;
}

.toast-close {
  flex: none;
  width: 22px;
  height: 22px;
  display: grid;
  place-items: center;
  border-radius: 6px;
  color: var(--ink-400);
  transition: background 0.15s, color 0.15s;
}

.toast-close:hover {
  background: #1b2c47;
  color: var(--ink-900);
}

.toast-enter-active,
.toast-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}

.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  transform: translateY(-8px) scale(0.97);
}

.toast-move {
  transition: transform 0.2s ease;
}
</style>
