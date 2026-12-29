<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { Plus, Search, ChevronDown, History, Lock, X, Users } from 'lucide-vue-next'
import CustomerContextCard from './CustomerContextCard.vue'
import { RECENT_CONVERSATIONS } from '@/data/mock'

const props = defineProps({
  customers: { type: Array, required: true },
  activeId: { type: String, required: true },
  customer: { type: Object, required: true },
  role: { type: String, default: 'manager' },
})
const emit = defineEmits(['select', 'new-chat', 'open-recent'])

const keyword = ref('')
const searchFocused = ref(false)
const recentOpen = ref(true)
const searchRef = ref(null)

const filteredCustomers = computed(() => {
  const key = keyword.value.trim().toLowerCase()
  if (!key) return props.customers
  return props.customers.filter((item) => {
    const haystack = [
      item.name,
      item.industry,
      item.grade,
      item.region,
      ...item.listTags.map((tag) => tag.label),
      ...item.contextTags.map((tag) => tag.label),
    ]
      .join(' ')
      .toLowerCase()
    return haystack.includes(key)
  })
})

const permissionText = computed(() =>
  props.role === 'supervisor'
    ? '主管视角：展示华东大区客户，敏感字段已脱敏'
    : '仅展示当前用户名下客户，敏感字段已脱敏',
)

function onGlobalKeydown(event) {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault()
    searchRef.value?.focus()
  }
}

onMounted(() => window.addEventListener('keydown', onGlobalKeydown))
onBeforeUnmount(() => window.removeEventListener('keydown', onGlobalKeydown))
</script>

<template>
  <aside class="left-panel" aria-label="业务对象与客户上下文">
    <div class="left-top">
      <button type="button" class="new-chat-btn" @click="emit('new-chat')">
        <Plus :size="16" :stroke-width="2.4" />
        <span>新对话</span>
      </button>

      <div class="search-box" :class="{ focused: searchFocused }">
        <Search :size="14" class="search-icon" />
        <input
          ref="searchRef"
          v-model="keyword"
          type="text"
          placeholder="搜索客户名称 / 行业 / 标签"
          aria-label="搜索客户"
          @focus="searchFocused = true"
          @blur="searchFocused = false"
        />
        <button v-if="keyword" type="button" class="search-clear" aria-label="清空搜索" @click="keyword = ''">
          <X :size="12" />
        </button>
        <kbd v-else class="search-kbd">⌘K</kbd>
      </div>
    </div>

    <div class="left-scroll">
      <div class="section-heading">
        <span class="sh-left">
          <Users :size="13" />
          我的客户
          <span class="count-badge">{{ customers.length }}</span>
        </span>
        <span class="sh-right">按最近跟进</span>
      </div>

      <div class="customer-list" role="listbox" aria-label="我的客户">
        <button
          v-for="item in filteredCustomers"
          :key="item.id"
          type="button"
          class="customer-item"
          :class="{ active: item.id === activeId }"
          role="option"
          :aria-selected="item.id === activeId"
          @click="emit('select', item.id)"
        >
          <span class="c-avatar" :style="{ background: item.theme.bg, color: item.theme.fg }">
            {{ item.logo }}
          </span>
          <span class="c-main">
            <span class="c-row1">
              <span class="c-name">{{ item.name }}</span>
              <span class="c-tags">
                <span v-for="tag in item.listTags" :key="tag.label" class="mini-tag" :class="`tone-${tag.tone}`">
                  {{ tag.label }}
                </span>
              </span>
            </span>
            <span class="c-sub">{{ item.listMeta }}</span>
          </span>
        </button>

        <div v-if="!filteredCustomers.length" class="customer-empty">
          <Search :size="18" />
          <p>未找到“{{ keyword }}”相关客户</p>
          <button type="button" @click="keyword = ''">清空搜索条件</button>
        </div>
      </div>

      <CustomerContextCard :customer="customer" />
    </div>

    <div class="left-bottom">
      <button
        type="button"
        class="recent-toggle"
        :aria-expanded="recentOpen"
        aria-controls="recent-conversation-list"
        @click="recentOpen = !recentOpen"
      >
        <span class="rt-left">
          <History :size="14" />
          最近对话
          <span class="count-soft">{{ RECENT_CONVERSATIONS.length }}</span>
        </span>
        <ChevronDown :size="15" class="rt-chev" :class="{ open: recentOpen }" />
      </button>

      <Transition name="recent">
        <div v-show="recentOpen" id="recent-conversation-list" class="recent-list">
          <button
            v-for="item in RECENT_CONVERSATIONS"
            :key="item.id"
            type="button"
            class="recent-item"
            :class="{ active: item.customerId === activeId }"
            :title="item.title"
            @click="emit('open-recent', item)"
          >
            <span class="recent-dot" :style="{ background: item.theme.bg, color: item.theme.fg }">
              {{ item.logo }}
            </span>
            <span class="recent-title">{{ item.title }}</span>
            <span class="recent-time">{{ item.timeShort }}</span>
          </button>
        </div>
      </Transition>

      <div class="permission-note">
        <Lock :size="12" />
        <span>{{ permissionText }}</span>
      </div>
    </div>
  </aside>
</template>

<style scoped>
.left-panel {
  display: flex;
  flex-direction: column;
  min-height: 0;
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: var(--r-lg);
  box-shadow: var(--shadow-md);
  overflow: hidden;
}

.left-top {
  flex: none;
  padding: 11px 12px 7px;
  display: flex;
  flex-direction: column;
  gap: 7px;
}

.new-chat-btn {
  height: 36px;
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  border-radius: 10px;
  background: linear-gradient(135deg, #4f94ff 0%, #3379f0 52%, #2362d8 100%);
  color: #fff;
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.01em;
  box-shadow: 0 8px 18px -9px rgba(47, 118, 240, 0.72), inset 0 1px 0 rgba(255, 255, 255, 0.25);
  transition: transform 0.15s ease, box-shadow 0.15s ease, filter 0.15s ease;
}

.new-chat-btn:hover {
  filter: brightness(1.03);
  transform: translateY(-1px);
  box-shadow: 0 11px 22px -10px rgba(47, 118, 240, 0.78), inset 0 1px 0 rgba(255, 255, 255, 0.25);
}

.new-chat-btn:active {
  transform: translateY(0);
}

.search-box {
  height: 33px;
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 0 9px;
  border-radius: 9px;
  background: #0a1324;
  border: 1px solid var(--line-soft);
  transition: background 0.15s, border-color 0.15s, box-shadow 0.15s;
}

.search-box.focused {
  background: #0b1629;
  border-color: rgba(96, 165, 250, 0.55);
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.14);
}

.search-icon {
  color: var(--ink-400);
  flex: none;
}

.search-box input {
  flex: 1;
  min-width: 0;
  height: 100%;
  border: 0;
  outline: none;
  background: transparent;
  font-size: 12px;
  color: var(--ink-800);
}

.search-box input::placeholder {
  color: var(--ink-400);
}

.search-kbd {
  flex: none;
  padding: 1px 5px;
  border-radius: 5px;
  border: 1px solid #24344e;
  background: #101b30;
  color: var(--ink-400);
  font-size: 10px;
  line-height: 1.5;
}

.search-clear {
  width: 20px;
  height: 20px;
  display: grid;
  place-items: center;
  border-radius: 5px;
  color: var(--ink-400);
}

.search-clear:hover {
  background: #16233a;
  color: var(--ink-700);
}

.left-scroll {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 2px 0 0;
}

.section-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 2px 13px 5px;
}

.sh-left {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 12px;
  font-weight: 700;
  color: var(--ink-800);
}

.sh-left svg {
  color: var(--ink-400);
}

.count-badge {
  display: inline-grid;
  place-items: center;
  min-width: 17px;
  height: 17px;
  padding: 0 5px;
  border-radius: 99px;
  background: #16233a;
  color: var(--ink-500);
  font-size: 10px;
  font-weight: 600;
  line-height: 1;
}

.sh-right {
  font-size: 10.5px;
  color: var(--ink-400);
}

.customer-list {
  display: flex;
  flex-direction: column;
  gap: 3px;
  padding: 0 8px;
}

.customer-item {
  position: relative;
  width: 100%;
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 5px 8px 5px 9px;
  border-radius: 10px;
  border: 1px solid transparent;
  text-align: left;
  transition: background 0.15s, border-color 0.15s, box-shadow 0.15s;
}

.customer-item:hover {
  background: #142138;
}

.customer-item.active {
  background: linear-gradient(135deg, rgba(59, 130, 246, 0.2) 0%, rgba(59, 130, 246, 0.09) 100%);
  border-color: rgba(96, 165, 250, 0.42);
  box-shadow: 0 6px 16px -10px rgba(0, 0, 0, 0.65);
}

.customer-item.active::before {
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

.c-avatar {
  width: 32px;
  height: 32px;
  flex: none;
  display: grid;
  place-items: center;
  border-radius: 9px;
  font-size: 13px;
  font-weight: 700;
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.1), 0 2px 6px rgba(0, 0, 0, 0.25);
}

.c-main {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.c-row1 {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  min-width: 0;
}

.c-name {
  font-size: 12.8px;
  font-weight: 600;
  color: var(--ink-900);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.c-tags {
  flex: none;
  display: inline-flex;
  align-items: center;
  gap: 3px;
}

.mini-tag {
  display: inline-flex;
  align-items: center;
  height: 17px;
  padding: 0 5px;
  border-radius: 4px;
  font-size: 9.5px;
  font-weight: 600;
  line-height: 1;
  white-space: nowrap;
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

.c-sub {
  font-size: 10.8px;
  color: var(--ink-500);
  line-height: 1.45;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.customer-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 5px;
  padding: 20px 10px;
  color: var(--ink-400);
  text-align: center;
}

.customer-empty p {
  font-size: 12px;
  color: var(--ink-500);
}

.customer-empty button {
  font-size: 11.5px;
  color: var(--brand-600);
  font-weight: 600;
}

.left-bottom {
  flex: none;
  border-top: 1px solid var(--line-soft);
  background: #0a1324;
  padding: 0 12px 9px;
}

.recent-toggle {
  width: 100%;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  color: var(--ink-700);
  font-size: 12px;
  font-weight: 600;
}

.rt-left {
  display: inline-flex;
  align-items: center;
  gap: 5px;
}

.rt-left svg {
  color: var(--ink-400);
}

.count-soft {
  display: inline-grid;
  place-items: center;
  min-width: 16px;
  height: 16px;
  padding: 0 4px;
  border-radius: 99px;
  background: #16233a;
  color: var(--ink-500);
  font-size: 9.5px;
  font-weight: 600;
}

.rt-chev {
  color: var(--ink-400);
  transition: transform 0.18s ease;
}

.rt-chev.open {
  transform: rotate(180deg);
}

.recent-list {
  display: flex;
  flex-direction: column;
  gap: 1px;
  max-height: 96px;
  overflow-y: auto;
  margin: 0 -3px 5px;
}

.recent-item {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 2px 5px;
  border-radius: 6px;
  text-align: left;
  transition: background 0.14s;
}

.recent-item:hover {
  background: #15233a;
}

.recent-item.active .recent-title {
  color: var(--ink-900);
  font-weight: 600;
}

.recent-dot {
  width: 16px;
  height: 16px;
  flex: none;
  display: grid;
  place-items: center;
  border-radius: 5px;
  font-size: 9px;
  font-weight: 700;
}

.recent-title {
  flex: 1;
  min-width: 0;
  font-size: 11.3px;
  color: var(--ink-600);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.recent-time {
  flex: none;
  font-size: 10px;
  color: var(--ink-400);
}

.permission-note {
  display: flex;
  align-items: flex-start;
  gap: 5px;
  padding-top: 6px;
  border-top: 1px dashed #1c2b44;
  color: var(--ink-500);
  font-size: 10.5px;
  line-height: 1.45;
}

.permission-note svg {
  flex: none;
  margin-top: 1px;
  color: var(--ink-400);
}

.recent-enter-active,
.recent-leave-active {
  transition: opacity 0.15s ease, transform 0.15s ease;
}

.recent-enter-from,
.recent-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}
</style>
