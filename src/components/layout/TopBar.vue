<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import {
  MessageSquareText,
  LibraryBig,
  Activity,
  ChevronDown,
  Bell,
  Building2,
  UserCog,
  Check,
  CheckCheck,
  Settings,
  CircleHelp,
  LogOut,
  FilePenLine,
  Ticket,
  BookOpen,
  LoaderCircle,
} from 'lucide-vue-next'
import logo from '@/assets/logo.png'
import { logout } from '@/api/user.js'
import { NAV_TABS, ROLES, NOTIFICATIONS } from '@/data/mock'
import { useClickOutside } from '@/composables/useClickOutside'
import { useToast } from '@/composables/useToast'

const props = defineProps({
  activeTab: { type: String, required: true },
  role: { type: String, required: true },
})
const emit = defineEmits(['update:activeTab', 'update:role'])

const router = useRouter()
const { push: toast } = useToast()

const TAB_ICONS = {
  workbench: MessageSquareText,
  knowledge: LibraryBig,
  evaluation: Activity,
}

const NOTIFICATION_ICONS = {
  orange: FilePenLine,
  red: Ticket,
  blue: BookOpen,
}

// 与原来登录逻辑保持一致：用户名由 api/user.js 的 login() 存入 localStorage
const username = computed(() => {
  const name = (localStorage.getItem('username') || '').trim()
  return name || '林晓雯'
})
const avatarText = computed(() => username.value.charAt(0).toUpperCase())

const actionsRef = ref(null)
const openMenu = ref(null)
const loggingOut = ref(false)

const notifications = ref(NOTIFICATIONS.map((item) => ({ ...item })))
const unreadCount = computed(() => notifications.value.filter((item) => !item.read).length)

const roleInfo = computed(() => ROLES.find((item) => item.id === props.role) || ROLES[0])

useClickOutside(actionsRef, () => {
  openMenu.value = null
})

function toggleMenu(name) {
  openMenu.value = openMenu.value === name ? null : name
}

function pickRole(role) {
  if (role.id !== props.role) {
    emit('update:role', role.id)
    toast({ message: `已切换为「${role.label}」视角`, tone: 'success' })
  }
  openMenu.value = null
}

function readOne(item) {
  item.read = true
}

function markAllRead() {
  if (!unreadCount.value) return
  notifications.value.forEach((item) => {
    item.read = true
  })
  toast({ message: '全部通知已标记为已读', tone: 'info' })
}

function onUserAction(label) {
  openMenu.value = null
  toast({ message: `静态原型：「${label}」为演示入口`, tone: 'info' })
}

/** 退出登录：调用原 api/user.js 的 logout()（内部会清理 token / username），再回到登录页 */
async function handleLogout() {
  if (loggingOut.value) return
  loggingOut.value = true
  openMenu.value = null
  try {
    await logout()
  } finally {
    loggingOut.value = false
    router.replace('/users/login')
  }
}
</script>

<template>
  <header class="topbar">
    <div class="topbar-left">
      <div class="brand">
        <span class="brand-logo-tile">
          <img :src="logo" alt="GKT" class="brand-logo" />
        </span>
        <span class="brand-name">客户经营智能助手</span>
        <span class="brand-edition">AI CRM</span>
      </div>
    </div>

    <nav class="topbar-tabs" aria-label="主导航">
      <button
        v-for="tab in NAV_TABS"
        :key="tab.key"
        type="button"
        class="tab-btn"
        :class="{ active: activeTab === tab.key }"
        :aria-current="activeTab === tab.key ? 'page' : undefined"
        @click="emit('update:activeTab', tab.key)"
      >
        <component :is="TAB_ICONS[tab.key]" :size="14" :stroke-width="2" />
        <span>{{ tab.label }}</span>
      </button>
    </nav>

    <div ref="actionsRef" class="topbar-actions">
      <!-- 角色切换 -->
      <div class="menu-anchor">
        <button
          type="button"
          class="role-trigger"
          :class="{ open: openMenu === 'role' }"
          aria-haspopup="listbox"
          :aria-expanded="openMenu === 'role'"
          @click="toggleMenu('role')"
        >
          <UserCog :size="14" />
          <span>{{ roleInfo.label }}</span>
          <ChevronDown :size="13" class="chev" :class="{ rotated: openMenu === 'role' }" />
        </button>

        <Transition name="pop">
          <div v-if="openMenu === 'role'" class="popover role-pop" role="listbox" aria-label="切换角色">
            <p class="pop-label">切换工作视角</p>
            <button
              v-for="role in ROLES"
              :key="role.id"
              type="button"
              class="role-option"
              :class="{ active: role.id === props.role }"
              role="option"
              :aria-selected="role.id === props.role"
              @click="pickRole(role)"
            >
              <span class="role-option-icon">
                <UserCog :size="15" />
              </span>
              <span class="role-option-text">
                <strong>{{ role.label }}</strong>
                <small>{{ role.desc }}</small>
              </span>
              <Check v-if="role.id === props.role" :size="15" class="option-check" />
            </button>
          </div>
        </Transition>
      </div>

      <!-- 租户标识 -->
      <div class="tenant-chip" title="当前租户：悟空云集团（TNT-7F2A）">
        <Building2 :size="14" />
        <span class="tenant-org">悟空云</span>
        <span class="tenant-sep"></span>
        <span class="tenant-id">TNT-7F2A</span>
      </div>

      <!-- 通知 -->
      <div class="menu-anchor">
        <button
          type="button"
          class="icon-btn"
          :class="{ open: openMenu === 'notify' }"
          aria-label="通知"
          aria-haspopup="true"
          :aria-expanded="openMenu === 'notify'"
          @click="toggleMenu('notify')"
        >
          <Bell :size="17" />
          <span v-if="unreadCount" class="unread-badge">{{ unreadCount }}</span>
        </button>

        <Transition name="pop">
          <div v-if="openMenu === 'notify'" class="popover notify-pop">
            <div class="notify-head">
              <div class="notify-title">
                <strong>通知</strong>
                <span v-if="unreadCount" class="notify-count">{{ unreadCount }} 条未读</span>
              </div>
              <button type="button" class="mark-read" :disabled="!unreadCount" @click="markAllRead">
                <CheckCheck :size="13" />
                全部已读
              </button>
            </div>
            <div class="notify-list">
              <button
                v-for="item in notifications"
                :key="item.id"
                type="button"
                class="notify-item"
                :class="{ unread: !item.read }"
                @click="readOne(item)"
              >
                <span class="notify-icon" :class="`tone-${item.tone}`">
                  <component :is="NOTIFICATION_ICONS[item.tone]" :size="14" />
                </span>
                <span class="notify-main">
                  <span class="notify-item-top">
                    <strong>{{ item.title }}</strong>
                    <small>{{ item.time }}</small>
                  </span>
                  <span class="notify-desc">{{ item.desc }}</span>
                </span>
                <span v-if="!item.read" class="notify-dot" aria-label="未读"></span>
              </button>
            </div>
            <div class="notify-foot">仅展示与当前租户、当前角色相关的提醒</div>
          </div>
        </Transition>
      </div>

      <!-- 用户 -->
      <div class="menu-anchor">
        <button
          type="button"
          class="user-trigger"
          :class="{ open: openMenu === 'user' }"
          aria-haspopup="true"
          :aria-expanded="openMenu === 'user'"
          @click="toggleMenu('user')"
        >
          <span class="user-avatar">{{ avatarText }}</span>
          <span class="user-name">{{ username }}</span>
          <ChevronDown :size="13" class="chev" :class="{ rotated: openMenu === 'user' }" />
        </button>

        <Transition name="pop">
          <div v-if="openMenu === 'user'" class="popover user-pop">
            <div class="user-card">
              <span class="user-avatar large">{{ avatarText }}</span>
              <div class="user-card-text">
                <strong>{{ username }}</strong>
                <p>{{ roleInfo.label }} · 华东大区 · 工号 0271</p>
              </div>
            </div>
            <div class="pop-divider"></div>
            <button type="button" class="user-menu-item" @click="onUserAction('个人设置')">
              <Settings :size="14" /> 个人设置
            </button>
            <button type="button" class="user-menu-item" @click="onUserAction('帮助与反馈')">
              <CircleHelp :size="14" /> 帮助与反馈
            </button>
            <div class="pop-divider"></div>
            <button
              type="button"
              class="user-menu-item danger"
              :disabled="loggingOut"
              @click="handleLogout"
            >
              <LoaderCircle v-if="loggingOut" :size="14" class="spin" />
              <LogOut v-else :size="14" />
              {{ loggingOut ? '正在退出…' : '退出登录' }}
            </button>
          </div>
        </Transition>
      </div>
    </div>
  </header>
</template>

<style scoped>
.topbar {
  flex: none;
  height: var(--topbar-h);
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  gap: 16px;
  padding: 0 20px;
  background: rgba(7, 13, 25, 0.88);
  border-bottom: 1px solid var(--line);
  backdrop-filter: blur(14px);
  position: relative;
  z-index: 50;
}

.topbar-left {
  display: flex;
  align-items: center;
  min-width: 0;
}

.brand {
  display: flex;
  align-items: center;
  gap: 9px;
  min-width: 0;
}

/* GKT 原始 Logo：放在浅色圆角底板上，保证原图配色在深色顶栏中清晰可见 */
.brand-logo-tile {
  height: 32px;
  flex: none;
  display: flex;
  align-items: center;
  padding: 4px 8px;
  border-radius: 9px;
  background: linear-gradient(180deg, #ffffff 0%, #eef3fb 100%);
  box-shadow: 0 4px 14px -6px rgba(59, 130, 246, 0.55), inset 0 0 0 1px rgba(255, 255, 255, 0.7);
}

.brand-logo {
  height: 23px;
  width: auto;
  display: block;
}

.brand-name {
  font-size: 15.5px;
  font-weight: 700;
  letter-spacing: 0.2px;
  color: var(--ink-900);
  white-space: nowrap;
}

.brand-edition {
  flex: none;
  padding: 2px 6px;
  border-radius: 5px;
  background: var(--brand-50);
  border: 1px solid var(--brand-100);
  color: var(--brand-700);
  font-size: 9.5px;
  font-weight: 700;
  letter-spacing: 0.07em;
  line-height: 1.4;
}

.topbar-tabs {
  display: flex;
  align-items: center;
  gap: 2px;
  padding: 3px;
  border-radius: 11px;
  background: #0a1324;
  border: 1px solid var(--line);
}

.tab-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 32px;
  padding: 0 14px;
  border-radius: 8px;
  color: var(--ink-500);
  font-size: 13px;
  font-weight: 500;
  white-space: nowrap;
  transition: color 0.16s, background 0.16s, box-shadow 0.16s;
}

.tab-btn:hover {
  color: var(--ink-800);
  background: rgba(148, 163, 184, 0.06);
}

.tab-btn.active {
  background: linear-gradient(180deg, #1a2a46 0%, #142138 100%);
  color: var(--ink-900);
  font-weight: 600;
  box-shadow: 0 1px 0 rgba(255, 255, 255, 0.05) inset, 0 6px 14px -8px rgba(0, 0, 0, 0.7),
    0 0 0 1px rgba(96, 165, 250, 0.16);
}

.tab-btn.active svg {
  color: var(--brand-600);
}

.topbar-actions {
  justify-self: end;
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.menu-anchor {
  position: relative;
}

.role-trigger,
.user-trigger {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 34px;
  padding: 0 10px;
  border-radius: 9px;
  border: 1px solid var(--line);
  background: #0e192d;
  color: var(--ink-700);
  font-size: 12.5px;
  font-weight: 600;
  white-space: nowrap;
  transition: border-color 0.15s, background 0.15s, box-shadow 0.15s;
}

.role-trigger:hover,
.role-trigger.open,
.user-trigger:hover,
.user-trigger.open {
  border-color: rgba(96, 165, 250, 0.42);
  background: #122038;
}

.role-trigger > svg:first-child {
  color: var(--brand-600);
}

.chev {
  color: var(--ink-400);
  transition: transform 0.18s ease;
}

.chev.rotated {
  transform: rotate(180deg);
}

.tenant-chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 34px;
  padding: 0 10px;
  border-radius: 9px;
  background: #0b1527;
  border: 1px solid var(--line-soft);
  color: var(--ink-500);
  font-size: 12px;
  white-space: nowrap;
}

.tenant-chip svg {
  color: var(--ink-400);
}

.tenant-id {
  font-family: var(--font-mono);
  font-size: 11px;
  font-weight: 600;
  color: var(--ink-700);
  letter-spacing: 0.02em;
}

.tenant-sep {
  width: 1px;
  height: 11px;
  background: #263650;
}

.icon-btn {
  position: relative;
  width: 34px;
  height: 34px;
  display: grid;
  place-items: center;
  border-radius: 9px;
  border: 1px solid transparent;
  color: var(--ink-500);
  transition: background 0.15s, color 0.15s, border-color 0.15s;
}

.icon-btn:hover,
.icon-btn.open {
  background: #122038;
  border-color: var(--line);
  color: var(--ink-900);
}

.unread-badge {
  position: absolute;
  top: 2px;
  right: 2px;
  min-width: 15px;
  height: 15px;
  padding: 0 4px;
  display: grid;
  place-items: center;
  border-radius: 99px;
  background: #3b82f6;
  color: #fff;
  font-size: 9.5px;
  font-weight: 700;
  line-height: 1;
  box-shadow: 0 0 0 2px #0a1324;
}

.user-trigger {
  padding: 0 8px 0 4px;
  border-color: transparent;
  background: transparent;
  gap: 7px;
}

.user-trigger:hover,
.user-trigger.open {
  background: #122038;
  border-color: var(--line);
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
  font-size: 12px;
  font-weight: 700;
  border: 1px solid rgba(147, 197, 253, 0.32);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.22);
}

.user-avatar.large {
  width: 40px;
  height: 40px;
  font-size: 15px;
}

.user-name {
  font-size: 12.5px;
  font-weight: 600;
  color: var(--ink-800);
  white-space: nowrap;
  max-width: 110px;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* ---------- 下拉浮层 ---------- */
.popover {
  position: absolute;
  top: calc(100% + 9px);
  right: 0;
  z-index: 80;
  background: #101b30;
  border: 1px solid #24354f;
  border-radius: 13px;
  box-shadow: var(--shadow-pop);
  padding: 6px;
}

.role-pop {
  width: 272px;
  padding: 8px;
}

.pop-label {
  padding: 4px 8px 7px;
  font-size: 11px;
  font-weight: 600;
  color: var(--ink-400);
  letter-spacing: 0.04em;
}

.role-option {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 8px;
  border-radius: 9px;
  text-align: left;
  transition: background 0.14s;
}

.role-option:hover {
  background: #16233a;
}

.role-option.active {
  background: var(--brand-50);
}

.role-option-icon {
  width: 30px;
  height: 30px;
  flex: none;
  display: grid;
  place-items: center;
  border-radius: 8px;
  background: #0b1527;
  border: 1px solid var(--line-soft);
  color: var(--ink-500);
}

.role-option.active .role-option-icon {
  background: var(--brand-100);
  border-color: rgba(96, 165, 250, 0.3);
  color: #bfdbfe;
}

.role-option-text {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 1px;
}

.role-option-text strong {
  font-size: 12.5px;
  font-weight: 600;
  color: var(--ink-900);
}

.role-option-text small {
  font-size: 11px;
  color: var(--ink-500);
  line-height: 1.45;
}

.option-check {
  flex: none;
  color: var(--brand-600);
}

.notify-pop {
  width: 348px;
  padding: 0;
  overflow: hidden;
}

.notify-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 13px 10px;
  border-bottom: 1px solid var(--line-soft);
}

.notify-title {
  display: flex;
  align-items: center;
  gap: 8px;
}

.notify-title strong {
  font-size: 13.5px;
  font-weight: 700;
  color: var(--ink-900);
}

.notify-count {
  padding: 1px 6px;
  border-radius: 99px;
  background: var(--brand-50);
  color: var(--brand-700);
  font-size: 10.5px;
  font-weight: 600;
}

.mark-read {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 11.5px;
  font-weight: 500;
  color: var(--ink-500);
  padding: 4px 6px;
  border-radius: 6px;
  transition: background 0.14s, color 0.14s;
}

.mark-read:hover:not(:disabled) {
  background: #16233a;
  color: var(--ink-900);
}

.mark-read:disabled {
  opacity: 0.45;
}

.notify-list {
  padding: 5px;
  display: flex;
  flex-direction: column;
  gap: 1px;
  max-height: 310px;
  overflow-y: auto;
}

.notify-item {
  position: relative;
  width: 100%;
  display: flex;
  align-items: flex-start;
  gap: 9px;
  padding: 9px 9px;
  border-radius: 9px;
  text-align: left;
  transition: background 0.14s;
}

.notify-item:hover {
  background: #16233a;
}

.notify-item.unread {
  background: rgba(59, 130, 246, 0.08);
}

.notify-item.unread:hover {
  background: rgba(59, 130, 246, 0.13);
}

.notify-icon {
  width: 28px;
  height: 28px;
  flex: none;
  display: grid;
  place-items: center;
  border-radius: 8px;
}

.notify-icon.tone-orange {
  background: rgba(251, 191, 36, 0.14);
  color: var(--amber);
}

.notify-icon.tone-red {
  background: var(--red-50);
  color: var(--red);
}

.notify-icon.tone-blue {
  background: var(--blue-50);
  color: var(--blue);
}

.notify-main {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.notify-item-top {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
}

.notify-item-top strong {
  font-size: 12.5px;
  font-weight: 600;
  color: var(--ink-800);
}

.notify-item-top small {
  flex: none;
  font-size: 10.5px;
  color: var(--ink-400);
}

.notify-desc {
  font-size: 11.5px;
  line-height: 1.55;
  color: var(--ink-500);
}

.notify-dot {
  position: absolute;
  right: 9px;
  bottom: 12px;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--brand-600);
}

.notify-foot {
  padding: 8px 13px;
  border-top: 1px solid var(--line-soft);
  background: #0b1527;
  font-size: 10.5px;
  color: var(--ink-400);
}

.user-pop {
  width: 244px;
  padding: 8px;
}

.user-card {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 4px 4px 8px;
}

.user-card-text {
  min-width: 0;
}

.user-card strong {
  display: block;
  font-size: 13px;
  font-weight: 700;
  color: var(--ink-900);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.user-card p {
  margin-top: 2px;
  font-size: 11px;
  color: var(--ink-500);
  white-space: nowrap;
}

.pop-divider {
  height: 1px;
  background: var(--line-soft);
  margin: 2px 4px 6px;
}

.user-menu-item {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 8px;
  border-radius: 8px;
  font-size: 12.5px;
  color: var(--ink-700);
  text-align: left;
  transition: background 0.14s, color 0.14s, opacity 0.14s;
}

.user-menu-item:hover:not(:disabled) {
  background: #16233a;
  color: var(--ink-900);
}

.user-menu-item.danger {
  color: var(--red);
}

.user-menu-item.danger:hover:not(:disabled) {
  background: var(--red-50);
  color: var(--red);
}

.user-menu-item:disabled {
  opacity: 0.6;
}

/* 下拉动效 */
.pop-enter-active,
.pop-leave-active {
  transition: opacity 0.15s ease, transform 0.15s ease;
  transform-origin: top right;
}

.pop-enter-from,
.pop-leave-to {
  opacity: 0;
  transform: translateY(-4px) scale(0.98);
}

@media (max-width: 1360px) {
  .brand-edition {
    display: none;
  }

  .tenant-org,
  .tenant-sep {
    display: none;
  }
}

@media (max-width: 1220px) {
  .topbar {
    gap: 10px;
    padding: 0 14px;
  }

  .tab-btn {
    padding: 0 10px;
  }

  .user-name {
    display: none;
  }
}
</style>
