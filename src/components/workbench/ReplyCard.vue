<script setup>
import { FileText, MessageCircle, Copy, TriangleAlert, BadgeCheck } from 'lucide-vue-next'
import { copyText } from '@/utils/clipboard'
import { scriptToText, citeInfo } from '@/utils/workbench'

const props = defineProps({
  reply: { type: Object, required: true },
  evidence: { type: Array, default: () => [] },
})
const emit = defineEmits(['cite', 'notice'])

function cite(id) {
  return citeInfo(id, props.evidence)
}

async function copyScript() {
  const ok = await copyText(scriptToText(props.reply, props.evidence))
  emit('notice', {
    message: ok ? '跟进话术已复制到剪贴板（含引用角标）' : '复制失败，请手动选择话术文本',
    tone: ok ? 'success' : 'warning',
  })
}
</script>

<template>
  <article class="reply-card">
    <!-- 客户摘要 -->
    <section class="reply-section">
      <div class="section-head">
        <span class="sec-icon"><FileText :size="13" /></span>
        <h4>客户摘要</h4>
        <span class="sec-hint">客户 360 · 订单 · 工单</span>
      </div>

      <div class="metrics">
        <div v-for="metric in reply.metrics" :key="metric.label" class="metric">
          <span class="metric-value">{{ metric.value }}</span>
          <span class="metric-label">{{ metric.label }}</span>
        </div>
      </div>

      <p class="summary-text">{{ reply.summary }}</p>
    </section>

    <div class="reply-divider"></div>

    <!-- 建议跟进话术 -->
    <section class="reply-section">
      <div class="section-head">
        <span class="sec-icon"><MessageCircle :size="13" /></span>
        <h4>建议跟进话术</h4>
        <span class="channel-chip">{{ reply.talkMeta }}</span>
        <button type="button" class="copy-btn" @click="copyScript">
          <Copy :size="12" />
          复制话术
        </button>
      </div>

      <div class="script-box">
        <p v-for="(paragraph, pIndex) in reply.script" :key="pIndex">
          <template v-for="(seg, sIndex) in paragraph" :key="sIndex">
            <button
              v-if="seg.cite"
              type="button"
              class="cite-ref"
              :title="`查看引用：${cite(seg.cite).title}`"
              :aria-label="`查看引用 ${cite(seg.cite).no}：${cite(seg.cite).title}`"
              @click="emit('cite', seg.cite)"
            >
              [{{ cite(seg.cite).no }}]
            </button>
            <strong v-else-if="seg.strong">{{ seg.text }}</strong>
            <template v-else>{{ seg.text }}</template>
          </template>
        </p>
      </div>
    </section>

    <!-- 风险提示 -->
    <section class="risk-box">
      <div class="risk-head">
        <span class="risk-title">
          <TriangleAlert :size="14" />
          风险提示
        </span>
        <span class="verified-pill">
          <BadgeCheck :size="12" />
          事实与合规校验通过
        </span>
      </div>
      <ul class="risk-list">
        <li v-for="(risk, index) in reply.risks" :key="index">{{ risk }}</li>
      </ul>
    </section>
  </article>
</template>

<style scoped>
.reply-card {
  background: #101b30;
  border: 1px solid #22324c;
  border-radius: 14px;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.28), 0 16px 34px -26px rgba(0, 0, 0, 0.7);
  padding: 14px 15px 13px;
}

.reply-section {
  min-width: 0;
}

.section-head {
  display: flex;
  align-items: center;
  gap: 6px;
  min-height: 24px;
}

.sec-icon {
  width: 22px;
  height: 22px;
  flex: none;
  display: grid;
  place-items: center;
  border-radius: 6px;
  background: var(--brand-50);
  color: var(--brand-600);
}

.section-head h4 {
  font-size: 13px;
  font-weight: 700;
  color: var(--ink-900);
  letter-spacing: 0.01em;
  white-space: nowrap;
}

.sec-hint {
  margin-left: auto;
  font-size: 10.5px;
  color: var(--ink-400);
  white-space: nowrap;
}

.channel-chip {
  display: inline-flex;
  align-items: center;
  height: 19px;
  padding: 0 6px;
  border-radius: 5px;
  background: rgba(148, 163, 184, 0.12);
  color: var(--ink-500);
  font-size: 10px;
  font-weight: 500;
  white-space: nowrap;
}

.copy-btn {
  margin-left: auto;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  height: 24px;
  padding: 0 8px;
  border-radius: 7px;
  border: 1px solid var(--line-strong);
  background: #0f1b30;
  color: var(--ink-600);
  font-size: 11px;
  font-weight: 500;
  white-space: nowrap;
  transition: border-color 0.15s, color 0.15s, background 0.15s;
}

.copy-btn:hover {
  border-color: rgba(96, 165, 250, 0.45);
  background: var(--brand-50);
  color: var(--brand-700);
}

.metrics {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  margin-top: 9px;
  border: 1px solid #1e2d46;
  border-radius: 10px;
  background: #0c1629;
  overflow: hidden;
}

.metric {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 1px;
  padding: 7px 10px 7px 11px;
  min-width: 0;
}

.metric + .metric::before {
  content: '';
  position: absolute;
  left: 0;
  top: 8px;
  bottom: 8px;
  width: 1px;
  background: #1e2d46;
}

.metric-value {
  font-size: 13.5px;
  font-weight: 700;
  color: var(--ink-900);
  line-height: 1.4;
  font-variant-numeric: tabular-nums;
  letter-spacing: -0.01em;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.metric-label {
  font-size: 10.5px;
  color: var(--ink-500);
  line-height: 1.4;
  white-space: nowrap;
}

.summary-text {
  margin-top: 9px;
  font-size: 13px;
  line-height: 1.78;
  color: var(--ink-700);
  text-align: justify;
}

.reply-divider {
  height: 1px;
  background: var(--line-soft);
  margin: 12px 0 11px;
}

.script-box {
  position: relative;
  margin-top: 9px;
  padding: 10px 12px 10px 13px;
  border-radius: 10px;
  border: 1px solid rgba(96, 165, 250, 0.24);
  border-left: 3px solid var(--brand);
  background: linear-gradient(180deg, rgba(59, 130, 246, 0.12) 0%, rgba(59, 130, 246, 0.055) 100%);
  display: flex;
  flex-direction: column;
  gap: 7px;
}

.script-box p {
  margin: 0;
  font-size: 13px;
  line-height: 1.8;
  color: #d8e4f5;
  text-align: justify;
}

.script-box strong {
  color: var(--brand-700);
  font-weight: 700;
}

.cite-ref {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 16px;
  padding: 0 3px;
  margin: 0 1px;
  vertical-align: 1px;
  border-radius: 4px;
  background: rgba(96, 165, 250, 0.22);
  color: #cfe4ff;
  font-family: var(--font-mono);
  font-size: 9.5px;
  font-weight: 700;
  line-height: 1;
  transition: background 0.14s, color 0.14s, transform 0.14s;
}

.cite-ref:hover {
  background: var(--brand);
  color: #fff;
  transform: translateY(-1px);
}

.risk-box {
  margin-top: 11px;
  padding: 9px 11px 10px;
  border-radius: 10px;
  border: 1px solid rgba(251, 191, 36, 0.24);
  background: rgba(251, 191, 36, 0.07);
}

.risk-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
}

.risk-title {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 12px;
  font-weight: 700;
  color: #fcd34d;
}

.verified-pill {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  height: 19px;
  padding: 0 6px;
  border-radius: 99px;
  background: var(--green-50);
  color: var(--green);
  font-size: 10px;
  font-weight: 600;
  white-space: nowrap;
}

.risk-list {
  margin-top: 6px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.risk-list li {
  position: relative;
  padding-left: 11px;
  font-size: 12px;
  line-height: 1.65;
  color: #e2cb96;
}

.risk-list li::before {
  content: '';
  position: absolute;
  left: 1px;
  top: 8px;
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background: #fbbf24;
}

@media (max-width: 1320px) {
  .metric {
    padding-left: 8px;
    padding-right: 6px;
  }

  .metric-value {
    font-size: 12.5px;
  }
}
</style>
