<script setup>
import { ref, computed, onBeforeUnmount } from 'vue'
import {
  FilePenLine,
  ShieldAlert,
  Building2,
  ArrowRight,
  Pencil,
  Check,
  X,
  LoaderCircle,
  CheckCircle2,
  ShieldCheck,
  CircleX,
  Undo2,
} from 'lucide-vue-next'

const props = defineProps({
  action: { type: Object, required: true },
  evidence: { type: Array, default: () => [] },
  operator: { type: String, default: '林晓雯' },
})
const emit = defineEmits(['notice'])

const editing = ref(false)
const draft = ref([])
const approving = ref(false)
let timer = null

onBeforeUnmount(() => {
  if (timer) clearTimeout(timer)
})

const status = computed(() => props.action.status)

const badgeText = computed(() => {
  if (editing.value) return '编辑中'
  if (status.value === 'approved') return '已执行'
  if (status.value === 'rejected') return '已拒绝'
  return '需人工确认'
})

function evidenceNo(id) {
  const idx = props.evidence.findIndex((item) => item.id === id)
  return idx >= 0 ? idx + 1 : '?'
}

function evidenceTitle(id) {
  const ev = props.evidence.find((item) => item.id === id)
  return ev ? `${ev.doc} ${ev.page}` : '未知来源'
}

function startEdit() {
  draft.value = props.action.fields.map((field) => field.new)
  editing.value = true
}

function cancelEdit() {
  editing.value = false
  draft.value = []
}

function saveEdit() {
  const cleaned = draft.value.map((value) => String(value ?? '').trim())
  if (cleaned.some((value) => !value)) {
    emit('notice', { message: '新值不能为空，请补充完整后再保存', tone: 'warning' })
    return
  }
  props.action.fields.forEach((field, index) => {
    field.new = cleaned[index]
  })
  editing.value = false
  draft.value = []
  emit('notice', { message: '已更新待确认内容，尚未写入 CRM', tone: 'success' })
}

function approve() {
  if (approving.value) return
  approving.value = true
  timer = setTimeout(() => {
    approving.value = false
    props.action.status = 'approved'
    props.action.auditId = `AUD-20261223-${Math.floor(1000 + Math.random() * 9000)}`
    emit('notice', {
      message: '已批准执行，跟进记录已写入 CRM，并记录审计日志',
      tone: 'success',
    })
  }, 800)
}

function reject() {
  if (approving.value) return
  editing.value = false
  props.action.status = 'rejected'
  emit('notice', { message: '已拒绝本次写操作，CRM 数据未发生变更', tone: 'info' })
}

function restore() {
  props.action.status = 'pending'
  props.action.auditId = null
  emit('notice', { message: '已撤销拒绝，写操作恢复为待确认', tone: 'info' })
}
</script>

<template>
  <section class="detail-card write-card" :class="`status-${status}`">
    <header class="card-head">
      <div class="card-title">
        <span class="title-icon amber"><FilePenLine :size="14" /></span>
        <h3>待确认写操作</h3>
      </div>
      <span class="confirm-badge" :class="{ editing, approved: status === 'approved', rejected: status === 'rejected' }">
        <ShieldAlert v-if="status === 'pending'" :size="11" />
        <CheckCircle2 v-else-if="status === 'approved'" :size="11" />
        <CircleX v-else :size="11" />
        {{ badgeText }}
      </span>
    </header>

    <div class="write-inner">
      <div class="write-title-row">
        <div class="wtr-main">
          <h4>{{ action.title }}</h4>
          <p class="write-object">
            <Building2 :size="12" />
            {{ action.object }}
          </p>
        </div>
      </div>

      <!-- Diff 视图 -->
      <div v-if="!editing" class="diff-table">
        <div class="diff-head">
          <span>字段</span>
          <span>原值 → 新值</span>
        </div>
        <div v-for="field in action.fields" :key="field.label" class="diff-row">
          <span class="diff-label">{{ field.label }}</span>
          <div class="diff-values">
            <span class="old-val" :class="{ empty: !field.old }">{{ field.old || '（空）' }}</span>
            <ArrowRight :size="12" class="diff-arrow" />
            <span class="new-val">{{ field.new || '（空）' }}</span>
          </div>
        </div>
      </div>

      <!-- 编辑视图 -->
      <div v-else class="edit-list">
        <label v-for="(field, index) in action.fields" :key="field.label" class="edit-field">
          <span class="edit-label">
            {{ field.label }}
            <small>原值：{{ field.old || '（空）' }}</small>
          </span>
          <input v-model="draft[index]" type="text" maxlength="60" placeholder="请输入新值" />
        </label>
      </div>

      <div class="write-meta">
        <span class="wm-label">修改理由</span>
        <p>{{ action.reason }}</p>
      </div>

      <div class="write-meta">
        <span class="wm-label">关联证据</span>
        <div class="ev-chips">
          <span v-for="id in action.evidenceIds" :key="id" class="ev-chip">
            <span class="ev-chip-no">[{{ evidenceNo(id) }}]</span>
            {{ evidenceTitle(id) }}
          </span>
        </div>
      </div>
    </div>

    <!-- 操作区：待确认 -->
    <div v-if="status === 'pending' && !editing" class="write-actions">
      <button type="button" class="wa-btn primary" :disabled="approving" @click="approve">
        <LoaderCircle v-if="approving" :size="14" class="spin" />
        <Check v-else :size="14" :stroke-width="2.5" />
        {{ approving ? '正在写入…' : '批准执行' }}
      </button>
      <button type="button" class="wa-btn secondary" :disabled="approving" @click="startEdit">
        <Pencil :size="13" />
        编辑
      </button>
      <button type="button" class="wa-btn ghost" :disabled="approving" @click="reject">拒绝</button>
    </div>

    <!-- 操作区：编辑中 -->
    <div v-else-if="editing" class="write-actions">
      <button type="button" class="wa-btn primary" @click="saveEdit">
        <Check :size="14" :stroke-width="2.5" />
        保存修改
      </button>
      <button type="button" class="wa-btn ghost" @click="cancelEdit">
        <X :size="14" />
        取消
      </button>
    </div>

    <!-- 结果：已批准 -->
    <div v-else-if="status === 'approved'" class="write-result approved">
      <div class="wr-main">
        <CheckCircle2 :size="16" />
        <div class="wr-text">
          <strong>已批准并写入 CRM</strong>
          <span>审计编号 <code>{{ action.auditId }}</code> · 操作人 {{ operator }}</span>
        </div>
      </div>
      <span class="wr-chip">
        <ShieldCheck :size="11" />
        已留痕
      </span>
    </div>

    <!-- 结果：已拒绝 -->
    <div v-else-if="status === 'rejected'" class="write-result rejected">
      <div class="wr-main">
        <CircleX :size="16" />
        <div class="wr-text">
          <strong>已拒绝，本次变更未写入 CRM</strong>
          <span>拒绝记录已写入审计日志 · 操作人 {{ operator }}</span>
        </div>
      </div>
      <button type="button" class="wr-undo" @click="restore">
        <Undo2 :size="12" />
        撤销
      </button>
    </div>
  </section>
</template>

<style scoped>
.detail-card {
  flex: none;
  background: #101b30;
  border: 1px solid #1e2d46;
  border-radius: 14px;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.28), 0 14px 30px -24px rgba(0, 0, 0, 0.7);
  overflow: hidden;
}

.write-card {
  border-color: rgba(251, 191, 36, 0.38);
  background: linear-gradient(180deg, rgba(251, 191, 36, 0.09) 0%, #101b30 46%);
  box-shadow: 0 0 0 1px rgba(251, 191, 36, 0.05), 0 18px 36px -26px rgba(0, 0, 0, 0.78);
}

.write-card.status-approved {
  border-color: rgba(52, 211, 153, 0.4);
  background: linear-gradient(180deg, rgba(52, 211, 153, 0.08) 0%, #101b30 46%);
  box-shadow: 0 0 0 1px rgba(52, 211, 153, 0.05), 0 16px 32px -26px rgba(0, 0, 0, 0.72);
}

.write-card.status-rejected {
  border-color: var(--line-strong);
  background: linear-gradient(180deg, #0e192d 0%, #101b30 46%);
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.3);
}

.card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 7px 11px 5px;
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

.title-icon.amber {
  background: rgba(251, 191, 36, 0.16);
  color: #fbbf24;
}

.card-title h3 {
  font-size: 12.8px;
  font-weight: 700;
  color: var(--ink-900);
  white-space: nowrap;
}

.confirm-badge {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  height: 21px;
  padding: 0 7px;
  border-radius: 99px;
  background: rgba(251, 191, 36, 0.12);
  border: 1px solid rgba(251, 191, 36, 0.34);
  color: #fcd34d;
  font-size: 10px;
  font-weight: 600;
  white-space: nowrap;
}

.confirm-badge.editing {
  background: var(--brand-50);
  border-color: rgba(96, 165, 250, 0.4);
  color: var(--brand-700);
}

.confirm-badge.approved {
  background: var(--green-50);
  border-color: rgba(52, 211, 153, 0.36);
  color: var(--green);
}

.confirm-badge.rejected {
  background: rgba(148, 163, 184, 0.12);
  border-color: var(--line-strong);
  color: var(--ink-500);
}

.write-inner {
  padding: 0 11px 2px;
}

.write-title-row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 8px;
}

.wtr-main {
  min-width: 0;
}

.write-title-row h4 {
  font-size: 13.2px;
  font-weight: 700;
  color: var(--ink-900);
  line-height: 1.35;
  letter-spacing: 0.01em;
}

.write-object {
  display: flex;
  align-items: center;
  gap: 4px;
  margin-top: 1px;
  font-size: 10.5px;
  color: var(--ink-500);
  line-height: 1.45;
}

.write-object svg {
  flex: none;
  color: var(--ink-400);
}

.diff-table {
  margin-top: 6px;
  border-radius: 9px;
  border: 1px solid rgba(251, 191, 36, 0.2);
  background: #0d182c;
  overflow: hidden;
}

.status-approved .diff-table {
  border-color: rgba(52, 211, 153, 0.22);
}

.status-rejected .diff-table {
  border-color: var(--line);
}

.diff-head,
.diff-row {
  display: grid;
  grid-template-columns: 62px minmax(0, 1fr);
  gap: 6px;
  align-items: center;
}

.diff-head {
  padding: 3px 8px;
  background: rgba(251, 191, 36, 0.05);
  border-bottom: 1px solid rgba(251, 191, 36, 0.14);
  font-size: 9.5px;
  font-weight: 600;
  color: var(--ink-400);
  letter-spacing: 0.02em;
}

.diff-row {
  padding: 3px 8px;
  align-items: start;
}

.diff-row + .diff-row {
  border-top: 1px dashed #1f2e46;
}

.status-approved .diff-head {
  background: rgba(52, 211, 153, 0.05);
  border-bottom-color: rgba(52, 211, 153, 0.14);
}

.status-rejected .diff-head {
  background: rgba(148, 163, 184, 0.06);
  border-bottom-color: var(--line-soft);
}

.diff-label {
  padding-top: 2px;
  font-size: 10.5px;
  font-weight: 600;
  color: var(--ink-600);
  white-space: nowrap;
}

.diff-values {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px;
  min-width: 0;
}

.old-val,
.new-val {
  display: inline-flex;
  align-items: center;
  padding: 2px 5px;
  border-radius: 5px;
  font-size: 10.5px;
  line-height: 1.4;
  word-break: break-word;
}

.old-val {
  background: #17243a;
  color: var(--ink-500);
  text-decoration: line-through;
  text-decoration-color: rgba(148, 163, 184, 0.55);
}

.old-val.empty {
  text-decoration: none;
  color: var(--ink-400);
  background: #0b1527;
  border: 1px dashed #2a3b58;
}

.new-val {
  background: rgba(52, 211, 153, 0.13);
  color: #6ee7b7;
  font-weight: 600;
}

.diff-arrow {
  flex: none;
  color: var(--ink-300);
}

.edit-list {
  margin-top: 9px;
  display: flex;
  flex-direction: column;
  gap: 7px;
}

.edit-field {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.edit-label {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
  font-size: 10.8px;
  font-weight: 600;
  color: var(--ink-600);
}

.edit-label small {
  font-size: 10px;
  font-weight: 400;
  color: var(--ink-400);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.edit-field input {
  width: 100%;
  height: 30px;
  padding: 0 8px;
  border-radius: 7px;
  border: 1px solid rgba(96, 165, 250, 0.42);
  background: #0a1425;
  font-size: 11.8px;
  color: var(--ink-900);
  outline: none;
  transition: border-color 0.15s, box-shadow 0.15s;
}

.edit-field input:focus {
  border-color: var(--brand-600);
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.16);
}

.write-meta {
  display: flex;
  align-items: flex-start;
  gap: 7px;
  margin-top: 5px;
}

.wm-label {
  flex: none;
  width: 46px;
  padding-top: 1px;
  font-size: 10.3px;
  font-weight: 500;
  color: var(--ink-400);
  white-space: nowrap;
}

.write-meta p {
  flex: 1;
  font-size: 10.8px;
  line-height: 1.55;
  color: var(--ink-700);
}

.ev-chips {
  flex: 1;
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}

.ev-chip {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  height: 20px;
  padding: 0 6px;
  border-radius: 5px;
  background: rgba(96, 165, 250, 0.12);
  border: 1px solid rgba(96, 165, 250, 0.26);
  color: var(--ink-700);
  font-size: 10px;
  font-weight: 500;
  white-space: nowrap;
}

.ev-chip-no {
  font-family: var(--font-mono);
  font-size: 9.5px;
  font-weight: 700;
  color: var(--brand-700);
}

.write-actions {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 7px;
  padding: 7px 11px 9px;
  border-top: 1px solid rgba(251, 191, 36, 0.16);
  background: rgba(8, 15, 28, 0.42);
}

.wa-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  height: 30px;
  border-radius: 9px;
  font-size: 11.8px;
  font-weight: 600;
  white-space: nowrap;
  transition: filter 0.15s, background 0.15s, border-color 0.15s, color 0.15s, transform 0.15s, opacity 0.15s;
}

.wa-btn.primary {
  flex: 1;
  padding: 0 12px;
  background: linear-gradient(135deg, #4f94ff 0%, #3379f0 55%, #2362d8 100%);
  color: #fff;
  box-shadow: 0 7px 15px -9px rgba(47, 118, 240, 0.72), inset 0 1px 0 rgba(255, 255, 255, 0.24);
}

.wa-btn.primary:hover:not(:disabled) {
  filter: brightness(1.04);
  transform: translateY(-1px);
}

.wa-btn.secondary {
  padding: 0 10px;
  border: 1px solid var(--line-strong);
  background: #142138;
  color: var(--ink-800);
}

.wa-btn.secondary:hover:not(:disabled) {
  border-color: rgba(96, 165, 250, 0.45);
  background: var(--brand-50);
  color: var(--brand-700);
}

.wa-btn.ghost {
  padding: 0 9px;
  color: var(--ink-500);
}

.wa-btn.ghost:hover:not(:disabled) {
  background: #16233a;
  color: var(--ink-900);
}

.wa-btn:disabled {
  opacity: 0.62;
}

.write-result {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-top: 8px;
  padding: 9px 11px;
  border-top: 1px solid var(--line-soft);
}

.write-result.approved {
  background: rgba(52, 211, 153, 0.08);
  border-top-color: rgba(52, 211, 153, 0.22);
}

.write-result.rejected {
  background: #0c1629;
  border-top-color: var(--line-soft);
}

.wr-main {
  display: flex;
  align-items: flex-start;
  gap: 7px;
  min-width: 0;
}

.wr-main > svg {
  flex: none;
  margin-top: 1px;
}

.approved .wr-main > svg {
  color: var(--green);
}

.rejected .wr-main > svg {
  color: var(--ink-500);
}

.wr-text {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 1px;
}

.wr-text strong {
  font-size: 12px;
  font-weight: 700;
  color: var(--ink-900);
}

.wr-text span {
  font-size: 10.3px;
  color: var(--ink-500);
  line-height: 1.45;
}

.wr-text code {
  font-family: var(--font-mono);
  font-size: 9.8px;
  font-weight: 600;
  color: var(--green-600);
}

.wr-chip {
  flex: none;
  display: inline-flex;
  align-items: center;
  gap: 3px;
  height: 21px;
  padding: 0 6px;
  border-radius: 99px;
  background: rgba(52, 211, 153, 0.1);
  border: 1px solid rgba(52, 211, 153, 0.35);
  color: var(--green);
  font-size: 9.8px;
  font-weight: 600;
  white-space: nowrap;
}

.wr-undo {
  flex: none;
  display: inline-flex;
  align-items: center;
  gap: 3px;
  height: 26px;
  padding: 0 8px;
  border-radius: 7px;
  border: 1px solid var(--line-strong);
  background: #101b30;
  color: var(--ink-600);
  font-size: 10.8px;
  font-weight: 600;
  transition: border-color 0.15s, color 0.15s, background 0.15s;
}

.wr-undo:hover {
  border-color: rgba(96, 165, 250, 0.45);
  background: var(--brand-50);
  color: var(--brand-700);
}
</style>
