<script setup>
import { ShoppingBag, Ticket, PhoneCall } from 'lucide-vue-next'

defineProps({
  customer: { type: Object, required: true },
})
</script>

<template>
  <section class="context-card" aria-label="客户上下文卡片">
    <div class="ctx-head">
      <span class="ctx-eyebrow">客户上下文</span>
      <span class="ctx-sync">
        <span class="sync-dot"></span>
        刚刚同步
      </span>
    </div>

    <div class="ctx-title-row">
      <h3>{{ customer.name }}</h3>
      <span class="grade-pill">{{ customer.grade }}</span>
    </div>

    <div class="ctx-grid">
      <div class="ctx-cell">
        <span class="k">客户等级</span>
        <span class="v">{{ customer.gradeShort }}</span>
      </div>
      <div class="ctx-cell">
        <span class="k">所属行业</span>
        <span class="v">{{ customer.industry }}</span>
      </div>
      <div class="ctx-cell">
        <span class="k">负责人</span>
        <span class="v">{{ customer.owner }}</span>
      </div>
      <div class="ctx-cell">
        <span class="k">所在区域</span>
        <span class="v">{{ customer.region }}</span>
      </div>
    </div>

    <div class="ctx-tags">
      <span class="k">风险 / 商机</span>
      <span class="ctx-tag" v-for="tag in customer.contextTags" :key="tag.label" :class="`tone-${tag.tone}`">
        {{ tag.label }}
      </span>
    </div>

    <div class="ctx-facts">
      <div class="fact">
        <span class="fact-icon"><ShoppingBag :size="14" /></span>
        <div class="fact-main">
          <div class="fact-line">
            <span class="fact-label">最近订单</span>
            <span class="fact-val">{{ customer.order.main }}</span>
          </div>
          <div class="fact-sub">{{ customer.order.sub }}</div>
        </div>
      </div>

      <div class="fact">
        <span class="fact-icon" :class="{ alert: customer.tickets.alert }"><Ticket :size="14" /></span>
        <div class="fact-main">
          <div class="fact-line">
            <span class="fact-label">未结工单</span>
            <span class="fact-val">{{ customer.tickets.main }}</span>
          </div>
          <div class="fact-sub" :class="{ danger: customer.tickets.alert }">{{ customer.tickets.sub }}</div>
        </div>
      </div>

      <div class="fact">
        <span class="fact-icon"><PhoneCall :size="14" /></span>
        <div class="fact-main">
          <div class="fact-line">
            <span class="fact-label">最近跟进</span>
            <span class="fact-val">{{ customer.followup.main }}</span>
          </div>
          <div class="fact-sub">{{ customer.followup.sub }}</div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.context-card {
  margin: 9px 12px 11px;
  padding: 11px 12px 10px;
  border-radius: 13px;
  border: 1px solid #1d2c44;
  background: linear-gradient(180deg, #0f1b30 0%, #0b1528 100%);
}

.ctx-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.ctx-eyebrow {
  font-size: 10.5px;
  font-weight: 700;
  letter-spacing: 0.08em;
  color: var(--ink-500);
}

.ctx-sync {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 10.5px;
  color: var(--ink-500);
}

.sync-dot {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: #34d399;
  box-shadow: 0 0 0 2.5px rgba(52, 211, 153, 0.18);
}

.ctx-title-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 5px;
}

.ctx-title-row h3 {
  font-size: 14px;
  font-weight: 700;
  color: var(--ink-900);
  letter-spacing: 0.01em;
}

.grade-pill {
  display: inline-flex;
  align-items: center;
  height: 19px;
  padding: 0 6px;
  border-radius: 5px;
  background: linear-gradient(135deg, rgba(59, 130, 246, 0.32), rgba(96, 165, 250, 0.14));
  border: 1px solid rgba(96, 165, 250, 0.34);
  color: #dbeafe;
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.01em;
  white-space: nowrap;
}

.ctx-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 4px 8px;
  margin-top: 7px;
  padding-top: 7px;
  border-top: 1px dashed #22324d;
}

.ctx-cell {
  display: flex;
  align-items: baseline;
  gap: 4px;
  min-width: 0;
}

.k {
  flex: none;
  font-size: 10.3px;
  color: var(--ink-400);
  line-height: 1.45;
  white-space: nowrap;
}

.v {
  flex: 1;
  min-width: 0;
  font-size: 11.5px;
  font-weight: 600;
  color: var(--ink-800);
  line-height: 1.45;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.ctx-tags {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 5px;
  margin-top: 7px;
}

.ctx-tags .k {
  margin-right: 1px;
}

.ctx-tag {
  display: inline-flex;
  align-items: center;
  height: 20px;
  padding: 0 6px;
  border-radius: 5px;
  font-size: 10.5px;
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

.tone-neutral {
  background: rgba(148, 163, 184, 0.14);
  color: var(--ink-600);
}

.ctx-facts {
  margin-top: 7px;
  padding-top: 6px;
  border-top: 1px dashed #22324d;
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.fact {
  display: flex;
  align-items: flex-start;
  gap: 7px;
}

.fact-icon {
  width: 22px;
  height: 22px;
  flex: none;
  display: grid;
  place-items: center;
  border-radius: 7px;
  background: #0e1a2f;
  border: 1px solid #22324c;
  color: var(--ink-500);
}

.fact-icon.alert {
  background: var(--red-50);
  border-color: rgba(248, 113, 113, 0.3);
  color: var(--red);
}

.fact-main {
  flex: 1;
  min-width: 0;
}

.fact-line {
  display: flex;
  align-items: baseline;
  gap: 6px;
  min-width: 0;
}

.fact-label {
  flex: none;
  font-size: 10.5px;
  color: var(--ink-400);
}

.fact-val {
  font-size: 11.2px;
  font-weight: 600;
  color: var(--ink-800);
  line-height: 1.45;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.fact-sub {
  margin-top: 1px;
  font-size: 10.2px;
  color: var(--ink-500);
  line-height: 1.45;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.fact-sub.danger {
  color: var(--red);
}
</style>
