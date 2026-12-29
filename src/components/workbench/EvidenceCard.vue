<script setup>
import { ref, watch } from 'vue'
import { BookOpen, ChevronDown, Quote } from 'lucide-vue-next'

const props = defineProps({
  evidence: { type: Array, default: () => [] },
  activeId: { type: String, default: null },
})
const emit = defineEmits(['activate'])

const expandedIds = ref([])

watch(
  () => props.evidence,
  () => {
    expandedIds.value = []
  },
)

function isOpen(id) {
  return expandedIds.value.includes(id)
}

function open(id) {
  if (!isOpen(id)) expandedIds.value = [...expandedIds.value, id]
}

function reset() {
  expandedIds.value = []
}

function toggle(item) {
  emit('activate', item.id)
  if (isOpen(item.id)) {
    expandedIds.value = expandedIds.value.filter((id) => id !== item.id)
  } else {
    expandedIds.value = [...expandedIds.value, item.id]
  }
}

defineExpose({ open, reset })
</script>

<template>
  <section class="detail-card">
    <header class="card-head">
      <div class="card-title">
        <span class="title-icon brand"><BookOpen :size="14" /></span>
        <h3>证据与引用</h3>
        <span v-if="evidence.length" class="count-pill">{{ evidence.length }} 条</span>
      </div>
      <span v-if="evidence.length" class="card-hint">点击展开原文片段</span>
    </header>

    <div v-if="evidence.length" class="evidence-list">
      <div
        v-for="(ev, index) in evidence"
        :id="`evidence-${ev.id}`"
        :key="ev.id"
        class="ev-item"
        :class="{ open: isOpen(ev.id), active: activeId === ev.id }"
        role="button"
        tabindex="0"
        :aria-expanded="isOpen(ev.id)"
        @click="toggle(ev)"
        @keydown.enter.prevent="toggle(ev)"
        @keydown.space.prevent="toggle(ev)"
      >
        <div class="ev-row">
          <span class="ev-index">[{{ index + 1 }}]</span>
          <div class="ev-main">
            <div class="ev-title-line">
              <span class="ev-doc">{{ ev.doc }}</span>
              <span class="ev-page">{{ ev.page }}</span>
            </div>
            <div class="ev-meta">{{ ev.category }} · 相似度 {{ ev.score }}</div>
          </div>
          <ChevronDown :size="15" class="ev-chevron" :class="{ open: isOpen(ev.id) }" />
        </div>

        <div v-if="isOpen(ev.id)" class="ev-snippet">
          <Quote :size="13" class="quote-ico" />
          <p>{{ ev.snippet }}</p>
          <div class="ev-foot">
            <span>{{ ev.category }} · {{ ev.version }}</span>
            <span>更新于 {{ ev.updated }}</span>
            <span class="ev-source">知识库原文</span>
          </div>
        </div>
      </div>
    </div>

    <div v-else class="card-empty">
      <BookOpen :size="18" />
      <p>暂无引用依据</p>
      <span>发起提问后，回答中的角标会在这里展示原文片段</span>
    </div>
  </section>
</template>

<style scoped>
.detail-card {
  flex: none;
  padding: 10px 11px 9px;
  background: #101b30;
  border: 1px solid #1e2d46;
  border-radius: 14px;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.28), 0 14px 30px -24px rgba(0, 0, 0, 0.7);
}

.card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  min-height: 22px;
}

.card-title {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
}

.title-icon {
  width: 24px;
  height: 24px;
  flex: none;
  display: grid;
  place-items: center;
  border-radius: 7px;
}

.title-icon.brand {
  background: var(--brand-50);
  color: var(--brand-600);
}

.card-title h3 {
  font-size: 12.8px;
  font-weight: 700;
  color: var(--ink-900);
  letter-spacing: 0.01em;
  white-space: nowrap;
}

.count-pill {
  display: inline-flex;
  align-items: center;
  height: 18px;
  padding: 0 6px;
  border-radius: 99px;
  background: #0b1527;
  color: var(--ink-500);
  font-size: 10px;
  font-weight: 600;
  white-space: nowrap;
}

.card-hint {
  font-size: 10px;
  color: var(--ink-400);
  white-space: nowrap;
}

.evidence-list {
  display: flex;
  flex-direction: column;
  gap: 5px;
  margin-top: 6px;
}

.ev-item {
  border-radius: 10px;
  border: 1px solid #1b2a43;
  background: #0b1527;
  cursor: pointer;
  transition: border-color 0.15s, background 0.15s, box-shadow 0.15s;
  scroll-margin: 14px;
}

.ev-item:hover {
  border-color: rgba(96, 165, 250, 0.42);
  background: #0e1b32;
}

.ev-item.active,
.ev-item.open {
  border-color: rgba(96, 165, 250, 0.5);
  background: rgba(59, 130, 246, 0.1);
  box-shadow: 0 6px 16px -12px rgba(0, 0, 0, 0.65);
}

.ev-row {
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 4px 8px;
}

.ev-index {
  flex: none;
  font-family: var(--font-mono);
  font-size: 10.5px;
  font-weight: 700;
  color: var(--brand-700);
}

.ev-main {
  flex: 1;
  min-width: 0;
}

.ev-title-line {
  display: flex;
  align-items: center;
  gap: 5px;
  min-width: 0;
}

.ev-doc {
  font-size: 12px;
  font-weight: 600;
  color: var(--ink-900);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.ev-page {
  flex: none;
  display: inline-flex;
  align-items: center;
  height: 17px;
  padding: 0 4px;
  border-radius: 4px;
  background: rgba(96, 165, 250, 0.2);
  color: #bfdbfe;
  font-family: var(--font-mono);
  font-size: 9.5px;
  font-weight: 700;
}

.ev-meta {
  margin-top: 0;
  font-size: 10px;
  color: var(--ink-500);
  line-height: 1.4;
}

.ev-chevron {
  flex: none;
  color: var(--ink-400);
  transition: transform 0.18s ease;
}

.ev-chevron.open {
  transform: rotate(180deg);
  color: var(--brand-600);
}

.ev-snippet {
  position: relative;
  margin: 0 8px 8px;
  padding: 7px 8px 6px 10px;
  border-radius: 8px;
  background: #0d1930;
  border: 1px solid rgba(96, 165, 250, 0.24);
  animation: snippetIn 0.18s ease;
}

@keyframes snippetIn {
  from {
    opacity: 0;
    transform: translateY(-3px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.quote-ico {
  position: absolute;
  top: 8px;
  right: 8px;
  color: rgba(96, 165, 250, 0.4);
}

.ev-snippet p {
  padding-right: 12px;
  font-size: 11.4px;
  line-height: 1.66;
  color: var(--ink-700);
  text-align: justify;
}

.ev-foot {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 4px 8px;
  margin-top: 7px;
  padding-top: 6px;
  border-top: 1px dashed rgba(96, 165, 250, 0.18);
  font-size: 9.8px;
  color: var(--ink-400);
}

.ev-source {
  margin-left: auto;
  color: var(--brand-600);
  font-weight: 600;
}

.card-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 3px;
  padding: 16px 8px 12px;
  text-align: center;
  color: var(--ink-400);
}

.card-empty p {
  margin-top: 2px;
  font-size: 12px;
  font-weight: 600;
  color: var(--ink-600);
}

.card-empty span {
  font-size: 10.8px;
  line-height: 1.5;
  color: var(--ink-400);
}
</style>
