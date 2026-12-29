<script setup>
import { ref, computed, watch } from 'vue'
import { ShieldCheck, FilePenLine, Sparkles } from 'lucide-vue-next'
import EvidenceCard from './EvidenceCard.vue'
import ToolCallsCard from './ToolCallsCard.vue'
import MemoryCard from './MemoryCard.vue'
import WriteActionCard from './WriteActionCard.vue'

const props = defineProps({
  customer: { type: Object, required: true },
  session: { type: Object, required: true },
  operatorName: { type: String, default: '林晓雯' },
})
const emit = defineEmits(['notice'])

const evidenceRef = ref(null)
const activeEvidenceId = ref(null)

const auditId = computed(() => props.session.writeAction?.auditId || null)

watch(
  () => props.session.evidence,
  () => {
    activeEvidenceId.value = null
  },
)

function focusEvidence(id) {
  activeEvidenceId.value = id
  evidenceRef.value?.open(id)
  requestAnimationFrame(() => {
    const el = document.getElementById(`evidence-${id}`)
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' })
  })
}

function resetEvidence() {
  activeEvidenceId.value = null
  evidenceRef.value?.reset()
}

defineExpose({ focusEvidence, resetEvidence })
</script>

<template>
  <aside class="detail-panel" aria-label="对象详情与动作面板">
    <div class="detail-scroll">
      <EvidenceCard
        ref="evidenceRef"
        :evidence="session.evidence"
        :active-id="activeEvidenceId"
        @activate="activeEvidenceId = $event"
      />

      <ToolCallsCard :tools="session.tools" :trace-id="session.traceId" />

      <MemoryCard :items="customer.memory" />

      <WriteActionCard
        v-if="session.writeAction"
        :key="session.writeAction.id"
        :action="session.writeAction"
        :evidence="session.evidence"
        :operator="operatorName"
        @notice="emit('notice', $event)"
      />

      <section v-else class="write-placeholder">
        <span class="wp-icon"><FilePenLine :size="15" /></span>
        <div class="wp-text">
          <strong>暂无待确认写操作</strong>
          <span>Agent 生成跟进记录或阶段变更后，会先放在这里等待你确认，不会直接写入 CRM。</span>
        </div>
        <Sparkles :size="13" class="wp-spark" />
      </section>
    </div>

    <div class="security-bar" :class="{ logged: !!auditId }">
      <ShieldCheck :size="15" />
      <span>写操作需人工确认；所有执行记录写入审计日志</span>
      <code v-if="auditId" class="audit-code">{{ auditId }}</code>
    </div>
  </aside>
</template>

<style scoped>
.detail-panel {
  display: flex;
  flex-direction: column;
  gap: 9px;
  min-width: 0;
  min-height: 0;
  height: 100%;
}

.detail-scroll {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 9px;
  padding: 0 3px 2px 0;
  margin-right: -3px;
}

.write-placeholder {
  flex: none;
  display: flex;
  align-items: flex-start;
  gap: 9px;
  padding: 12px;
  border-radius: 14px;
  border: 1px dashed var(--line-strong);
  background: rgba(13, 23, 42, 0.62);
  color: var(--ink-500);
}

.wp-icon {
  width: 28px;
  height: 28px;
  flex: none;
  display: grid;
  place-items: center;
  border-radius: 8px;
  background: #101b30;
  border: 1px solid var(--line);
  color: var(--ink-400);
}

.wp-text {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.wp-text strong {
  font-size: 12px;
  font-weight: 600;
  color: var(--ink-700);
}

.wp-text span {
  font-size: 10.8px;
  line-height: 1.55;
  color: var(--ink-500);
}

.wp-spark {
  flex: none;
  color: var(--ink-300);
  margin-top: 2px;
}

.security-bar {
  flex: none;
  display: flex;
  align-items: center;
  gap: 6px;
  min-height: 36px;
  padding: 7px 11px;
  border-radius: 11px;
  border: 1px solid #22324c;
  background: rgba(12, 22, 40, 0.92);
  color: var(--ink-500);
  font-size: 11.2px;
  line-height: 1.4;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.3);
  backdrop-filter: blur(8px);
}

.security-bar svg {
  flex: none;
  color: var(--green);
}

.security-bar.logged {
  border-color: rgba(52, 211, 153, 0.36);
  background: rgba(52, 211, 153, 0.07);
}

.audit-code {
  flex: none;
  margin-left: auto;
  padding: 2px 5px;
  border-radius: 5px;
  background: var(--green-50);
  color: var(--green-600);
  font-family: var(--font-mono);
  font-size: 9.5px;
  font-weight: 600;
  white-space: nowrap;
}
</style>
