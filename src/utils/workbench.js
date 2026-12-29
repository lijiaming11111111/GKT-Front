import { DEFAULT_EVIDENCE, MODELS } from '@/data/mock'

/** Agent 执行时间线的 4 个固定步骤 */
export const STEP_TEMPLATE = [
  { key: 'customer', label: '查询客户360' },
  { key: 'knowledge', label: '检索政策与话术库' },
  { key: 'draft', label: '生成跟进草稿' },
  { key: 'check', label: '事实与合规校验' },
]

/** 新建对话时的生成节奏：累计 4.1s 完成 4 步，4.25s 输出结果 */
export const GEN_PLAN = [
  { duration: 800, tokens: 860, meta: '0.8s' },
  { duration: 1100, tokens: 1720, meta: '1.1s' },
  { duration: 1500, tokens: 2460, meta: '1.5s' },
  { duration: 700, tokens: 2580, meta: '0.7s' },
]
export const GEN_FINALIZE_MS = 4250
export const GEN_TOTAL_SECONDS = '4.3s'

const SEED_STEP_METAS = ['1.2s', '2.1s', '6.8s', '2.3s']

let actionSeq = 0

export function clone(value) {
  return JSON.parse(JSON.stringify(value))
}

export function formatSeconds(ms) {
  return `${(Math.max(0, ms) / 1000).toFixed(1)}s`
}

export function createWriteAction(customer) {
  actionSeq += 1
  return {
    id: `wa-${customer.id}-${actionSeq}`,
    title: customer.writeAction.title,
    object: `${customer.name} · 客户跟进记录`,
    reason: customer.writeAction.reason,
    evidenceIds: [...customer.writeAction.evidenceIds],
    fields: customer.writeAction.fields.map((field) => ({ ...field })),
    status: 'pending',
    auditId: null,
  }
}

function createSeedSteps() {
  return STEP_TEMPLATE.map((step, index) => ({
    ...step,
    status: 'done',
    meta: SEED_STEP_METAS[index],
  }))
}

/** 每个客户的初始会话：与截图中的“已完成的对话”一致 */
export function createSeedSession(customer) {
  const model = MODELS[0]
  const time = customer.seedTime || '10:24'
  return {
    presetId: customer.id,
    messages: [
      {
        id: `u-seed-${customer.id}`,
        role: 'user',
        text: customer.seedPrompt,
        time,
        attachments: [],
      },
      {
        id: `a-seed-${customer.id}`,
        role: 'assistant',
        status: 'done',
        modelId: model.id,
        modelName: model.name,
        time,
        elapsed: '12.4s',
        tokens: 2846,
        feedback: null,
        steps: createSeedSteps(),
        reply: clone(customer.reply),
      },
    ],
    evidence: clone(DEFAULT_EVIDENCE),
    tools: clone(customer.tools),
    writeAction: createWriteAction(customer),
    traceId: 'tr_9f2a41c8',
    usage: { tokens: 2846, latencyMs: 12400, firstTokenMs: 900, running: false },
    generating: false,
    activeRunId: null,
    runStartedAt: 0,
    lastModelId: model.id,
  }
}

export function createEmptySession() {
  return {
    presetId: null,
    messages: [],
    evidence: [],
    tools: [],
    writeAction: null,
    traceId: '',
    usage: { tokens: 0, latencyMs: 0, firstTokenMs: 0, running: false },
    generating: false,
    activeRunId: null,
    runStartedAt: 0,
    lastModelId: MODELS[0].id,
  }
}

export function createRunningMessage({ id, time, model }) {
  return {
    id,
    role: 'assistant',
    status: 'running',
    modelId: model.id,
    modelName: model.name,
    time,
    elapsed: '',
    tokens: 120,
    feedback: null,
    steps: STEP_TEMPLATE.map((step, index) => ({
      ...step,
      status: index === 0 ? 'running' : 'pending',
      meta: index === 0 ? '执行中' : '等待中',
    })),
    reply: null,
  }
}

/**
 * 生成回答内容（Mock）：沿用当前客户的经营数据与政策引用
 */
export function buildReply(customer) {
  return clone(customer.reply)
}

/** 将结构化话术拼成纯文本，用于复制 */
export function scriptToText(reply, evidence) {
  const citeNo = (id) => {
    const idx = evidence.findIndex((item) => item.id === id)
    return idx > -1 ? idx + 1 : '?'
  }
  return reply.script
    .map((paragraph) =>
      paragraph
        .map((seg) => {
          if (seg.cite) return `[${citeNo(seg.cite)}]`
          return seg.text || ''
        })
        .join(''),
    )
    .join('\n\n')
}

export function citeInfo(id, evidence) {
  const idx = evidence.findIndex((item) => item.id === id)
  if (idx < 0) return { no: '?', title: '' }
  const ev = evidence[idx]
  return { no: idx + 1, title: `${ev.doc} ${ev.page}` }
}
