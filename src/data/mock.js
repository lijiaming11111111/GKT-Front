// ============================================================
// Mock 数据：全部为静态演示数据，不请求任何后端接口
// ============================================================

export const NAV_TABS = [
  { key: 'workbench', label: 'AI 工作台' },
  { key: 'knowledge', label: '知识库管理' },
  { key: 'evaluation', label: '评测与 Trace' },
]

export const ROLES = [
  { id: 'manager', label: '客户经理', desc: '仅查看名下客户与个人会话' },
  { id: 'supervisor', label: '主管', desc: '查看团队客户、写操作审批与审计记录' },
]

export const MODELS = [
  {
    id: 'crm-pro',
    name: 'CRM-Pro',
    badge: '推荐',
    desc: '长上下文 · 复杂经营分析与话术生成',
    supports: ['附件', '图片'],
    context: '128K',
  },
  {
    id: 'crm-flash',
    name: 'CRM-Flash',
    badge: '极速',
    desc: '低延迟 · 高频问答与内容摘要',
    supports: ['附件'],
    context: '64K',
  },
  {
    id: 'deep-reason',
    name: 'DeepReason R1',
    badge: '深度',
    desc: '多步推理 · 长链路规划与校验',
    supports: ['附件', '图片'],
    context: '200K',
  },
]

export const QUICK_COMMANDS = [
  { id: 'summary', label: '总结客户', prompt: (c) => `总结${c.name}近期情况，提炼关键指标与下一步建议。` },
  { id: 'talk', label: '生成跟进话术', prompt: (c) => `为${c.name}生成一份可执行的跟进话术，并标注引用依据。` },
  { id: 'policy', label: '查产品政策', prompt: (c) => `查询与${c.name}当前阶段相关的产品政策与适用边界。` },
  { id: 'risk', label: '识别流失风险', prompt: (c) => `识别${c.name}的流失风险信号，并给出挽回建议。` },
]

/** 全局引用依据：回答中的 [1][2] 均指向这里 */
export const DEFAULT_EVIDENCE = [
  {
    id: 'e1',
    doc: '《续约政策手册》',
    page: 'P3',
    category: '内部制度',
    version: '2026 版',
    updated: '2026-11-18',
    score: '0.92',
    snippet:
      '针对合同到期前 120 天内启动续约的 A 级客户，可申请续约折扣最高 9.5 折，并叠加最长 2 周的标准延保服务；折扣需在报价审批流中关联客户等级证明，且不得与渠道返点同时使用。',
  },
  {
    id: 'e2',
    doc: '《标准跟进话术》',
    page: 'P12',
    category: '销售赋能',
    version: '2026 版',
    updated: '2026-10-30',
    score: '0.88',
    snippet:
      '续约场景五步法：① 同步近期交付进展；② 复述客户核心关切；③ 给出可验证的承诺；④ 引用当期政策权益；⑤ 提出明确的下一次沟通时间。避免使用“肯定”“保证”等绝对化表述。',
  },
]

export const RECENT_CONVERSATIONS = [
  {
    id: 'rc-1',
    customerId: 'huadong-a',
    title: '华东制造A · 跟进话术生成',
    timeShort: '10:24',
    logo: '华',
    theme: { bg: '#ffebdd', fg: '#d9491b' },
  },
  {
    id: 'rc-2',
    customerId: 'xinghe-c',
    title: '星河零售C · 流失风险分析',
    timeShort: '昨天',
    logo: '星',
    theme: { bg: '#efebff', fg: '#6647e8' },
  },
  {
    id: 'rc-3',
    customerId: 'beifang-b',
    title: '北方科技B · 续约进度复盘',
    timeShort: '12-20',
    logo: '北',
    theme: { bg: '#e8f0ff', fg: '#2f5cd8' },
  },
  {
    id: 'rc-4',
    customerId: 'yunling-d',
    title: '云岭能源D · 增购机会挖掘',
    timeShort: '12-18',
    logo: '云',
    theme: { bg: '#e4f6ee', fg: '#0f8a5f' },
  },
]

const TOOL_DESC = {
  get_customer_360: '拉取客户画像、合同与关键联系人',
  query_orders: '查询近 90 天订单、回款与交付',
  search_knowledge: '检索政策与话术知识库',
}

const makeTools = (durations) =>
  ['get_customer_360', 'query_orders', 'search_knowledge'].map((name, i) => ({
    name,
    desc: TOOL_DESC[name],
    duration: durations[i],
    status: 'success',
  }))

// ============================================================
// 客户数据（4 个 Mock 客户）
// ============================================================
export const CUSTOMERS = [
  {
    id: 'huadong-a',
    name: '华东制造A',
    logo: '华',
    theme: { bg: '#ffebdd', fg: '#d9491b' },
    listTags: [
      { label: '高潜', tone: 'blue' },
      { label: '风险', tone: 'red' },
    ],
    listMeta: '装备制造 · A 级 · 3 天前跟进',
    grade: 'A 级 · 战略客户',
    gradeShort: 'A 级',
    industry: '装备制造',
    owner: '林晓雯（我）',
    region: '上海 · 华东',
    contextTags: [
      { label: '高潜', tone: 'blue' },
      { label: '交付风险', tone: 'red' },
      { label: '续约窗口', tone: 'amber' },
    ],
    order: { main: 'SO-2026-0912 · ¥128.6 万', sub: '交付中 · 预计 12/28 验收' },
    tickets: { main: '2 个未结 · 1 个临期', sub: 'TK-4831 响应超时 4h', alert: true },
    followup: { main: '3 天前 · 电话沟通', sub: '客户关注二期交付排期' },
    memory: [
      { label: '偏好', value: '周报格式', tone: 'blue' },
      { label: '上次结论', value: '关注交付周期', tone: 'amber' },
      { label: '最近跟进', value: '3 天前', tone: 'green' },
    ],
    seedPrompt: '帮我总结 A 客户近期情况，并生成一份跟进话术。',
    seedTime: '10:24',
    recentTitle: '华东制造A · 跟进话术生成',
    reply: {
      metrics: [
        { value: 'A 级', label: '战略客户' },
        { value: '98 天', label: '距合同到期' },
        { value: '¥128.6 万', label: '在执行订单' },
        { value: '2 个', label: '未结工单' },
      ],
      summary:
        '华东制造A 是 A 级战略客户，当前处于二期续约窗口（合同 2027-03-31 到期）。近 90 天完成 2 笔交付，回款率 86%，合作基本盘稳定；在执行订单 SO-2026-0912（¥128.6 万）已进入验收冲刺，预计 12 月 28 日完成。客户高层近期多次关注交付周期与工单响应，其中工单 TK-4831 已超时 4 小时，是续约推进前需要优先处理的体验风险。',
      talkMeta: '电话跟进 · 续约推进',
      script: [
        [
          {
            text: '王总您好，我是华东制造A 的客户经理林晓雯。今天想按照咱们一贯的沟通节奏，先跟您同步二期项目的进展',
          },
          { cite: 'e2' },
          {
            text: '：SO-2026-0912 目前已完成核心产线部署，计划在 12 月 28 日完成验收，验收清单我今天下班前发您确认。',
          },
        ],
        [
          {
            text: '关于您上次提到的交付周期，我们已经协调交付团队增派 1 名实施顾问驻场，并安排专人跟进工单 TK-4831，确保本周内闭环。后续这类问题您可以随时在服务群里 @ 我，我会第一时间响应。',
          },
        ],
        [
          { text: '另外，按现行续约政策，本季度内完成续约可申请 ' },
          { text: '9.5 折', strong: true },
          { text: ' 并叠加 2 周标准延保服务' },
          { cite: 'e1' },
          {
            text: '。如果您对条款没有异议，我想约交付负责人一起，和您做一次 20 分钟的进度对齐，您看本周四下午 3 点方便吗？',
          },
        ],
      ],
      risks: [
        '工单 TK-4831 已超时 4 小时，话术中“本周内闭环”的承诺需在发送前与交付团队确认排期。',
        '9.5 折续约折扣仅限本季度内签约，且不可与渠道返点同享，已在话术中注明有效期。',
      ],
    },
    tools: makeTools(['1.2s', '0.8s', '2.2s']),
    writeAction: {
      title: '更新 CRM 跟进记录',
      reason: '客户进入续约窗口，需同步更新跟进阶段与下次跟进时间。',
      evidenceIds: ['e1', 'e2'],
      fields: [
        { label: '跟进阶段', old: '交付中', new: '续约推进' },
        { label: '下次跟进', old: '', new: '2026-12-24 15:00' },
        { label: '跟进摘要', old: '', new: '二期交付进度对齐，确认续约折扣意向' },
      ],
    },
  },

  {
    id: 'beifang-b',
    name: '北方科技B',
    logo: '北',
    theme: { bg: '#e8f0ff', fg: '#2f5cd8' },
    listTags: [{ label: '续约中', tone: 'violet' }],
    listMeta: '信息技术 · A 级 · 1 天前跟进',
    grade: 'A 级 · 核心客户',
    gradeShort: 'A 级',
    industry: '信息技术',
    owner: '林晓雯（我）',
    region: '北京 · 华北',
    contextTags: [
      { label: '续约中', tone: 'violet' },
      { label: '增购机会', tone: 'amber' },
      { label: '法务评审', tone: 'blue' },
    ],
    order: { main: 'SO-2026-1047 · ¥86.0 万', sub: '已交付 · 待续约报价确认' },
    tickets: { main: '1 个未结 · 正常处理中', sub: 'TK-4790 预计今日闭环', alert: false },
    followup: { main: '1 天前 · 线上会议', sub: '续约条款评审中，法务待反馈' },
    memory: [
      { label: '偏好', value: '邮件纪要', tone: 'blue' },
      { label: '上次结论', value: '报价需分项列示', tone: 'amber' },
      { label: '最近跟进', value: '1 天前', tone: 'green' },
    ],
    seedPrompt: '北方科技B 的续约进展如何？帮我梳理风险并生成一段推进话术。',
    seedTime: '09:36',
    recentTitle: '北方科技B · 续约进度复盘',
    reply: {
      metrics: [
        { value: 'A 级', label: '核心客户' },
        { value: '64 天', label: '距合同到期' },
        { value: '¥126 万', label: '续约意向金额' },
        { value: '1 个', label: '未结工单' },
      ],
      summary:
        '北方科技B 为 A 级核心客户，当前处于续约报价阶段（合同 2027-02-25 到期）。续约意向金额约 ¥126 万，客户已完成《续约确认书》首轮评审，仅剩服务级别与分项报价两项待法务确认。客户明确要求将软件订阅、实施服务与运维支持分项列示；整体推进节奏可控，但法务对自动续约条款存在保留意见，需要在终审前完成文本调整。',
      talkMeta: '电话跟进 · 商务谈判',
      script: [
        [
          { text: '李总您好，我是北方科技B 的客户经理林晓雯。按照标准续约跟进节奏，今天想先和您对齐一下合同条款的评审进展' },
          { cite: 'e2' },
          { text: '：目前《续约确认书》已完成首轮评审，剩下服务级别与分项报价两项待法务确认。' },
        ],
        [
          {
            text: '关于报价，我们已经按您上次的要求拆分为软件订阅、实施服务与运维支持三项，方便贵司财务分项核算，正式版本会在本周五前发到您的邮箱。',
          },
        ],
        [
          { text: '续约权益方面，按现行政策，本季度内完成签约可申请 ' },
          { text: '9.5 折', strong: true },
          { text: ' 并叠加 2 周标准延保服务' },
          { cite: 'e1' },
          {
            text: '。如果条款方向没有问题，我想约您和法务同事在周五上午 10:30 做一次 30 分钟的终审沟通，您看方便吗？',
          },
        ],
      ],
      risks: [
        '客户法务对“自动续约”条款持保留意见，话术已改为“到期前书面确认续约”，避免触发合规异议。',
        '9.5 折折扣不可与渠道返点同享，客户曾询问叠加优惠，沟通时需明确权益边界。',
      ],
    },
    tools: makeTools(['1.1s', '0.7s', '1.9s']),
    writeAction: {
      title: '更新 CRM 跟进记录',
      reason: '续约进入商务谈判阶段，需同步阶段与下次跟进安排。',
      evidenceIds: ['e1', 'e2'],
      fields: [
        { label: '跟进阶段', old: '续约报价', new: '商务谈判' },
        { label: '下次跟进', old: '2026-12-23 18:00', new: '2026-12-25 10:30' },
        { label: '跟进摘要', old: '已发送首版续约报价', new: '条款首轮评审完成，待法务确认分项报价' },
      ],
    },
  },

  {
    id: 'xinghe-c',
    name: '星河零售C',
    logo: '星',
    theme: { bg: '#efebff', fg: '#6647e8' },
    listTags: [{ label: '流失预警', tone: 'red' }],
    listMeta: '连锁零售 · B 级 · 5 天前跟进',
    grade: 'B 级 · 成长客户',
    gradeShort: 'B 级',
    industry: '连锁零售',
    owner: '林晓雯（我）',
    region: '杭州 · 华东',
    contextTags: [
      { label: '流失预警', tone: 'red' },
      { label: '尾款逾期', tone: 'amber' },
      { label: '对接人变更', tone: 'neutral' },
    ],
    order: { main: 'SO-2026-0788 · ¥54.2 万', sub: '已验收 · 尾款逾期 12 天' },
    tickets: { main: '3 个未结 · 2 个超时', sub: 'TK-4712 / TK-4818 待处理', alert: true },
    followup: { main: '5 天前 · 微信沟通', sub: '对接人调整，新负责人尚未建联' },
    memory: [
      { label: '偏好', value: '微信简短沟通', tone: 'blue' },
      { label: '上次结论', value: '对续费价格敏感', tone: 'amber' },
      { label: '最近跟进', value: '5 天前', tone: 'green' },
    ],
    seedPrompt: '分析星河零售C 的流失风险，并给出挽回动作和沟通话术。',
    seedTime: '16:40',
    recentTitle: '星河零售C · 流失风险分析',
    reply: {
      metrics: [
        { value: 'B 级', label: '成长客户' },
        { value: '38 天', label: '距合同到期' },
        { value: '12 天', label: '尾款逾期' },
        { value: '3 个', label: '未结工单' },
      ],
      summary:
        '星河零售C 为 B 级成长客户，合同将在 38 天后到期，续约意向暂不明确。近 30 天系统活跃度下降 42%，对接人于 2 周前更换，新负责人尚未完成建联；同时存在 2 个超时工单与 12 天尾款逾期，流失风险评级为「高」。建议本周内由客户经理联合服务负责人完成新对接人触达，先解决服务遗留问题，再启动续约方案沟通。',
      talkMeta: '电话跟进 · 流失挽回',
      script: [
        [
          { text: '周总您好，我是星河零售C 的客户经理林晓雯。了解到贵司运营团队近期有调整，今天想先跟您做一次简短的服务交接同步' },
          { cite: 'e2' },
          { text: '。' },
        ],
        [
          {
            text: '过去一个季度，系统整体运行平稳，但有 2 个工单处理超时，我们已升级至区域服务负责人专项跟进；另外有一笔尾款逾期 12 天，也想和您核对一下贵司的付款流程是否有变化。',
          },
        ],
        [
          { text: '针对贵司今年的降本诉求，我们已启动专项续约评估，会结合现行续约政策与服务履约情况为您争取更合适的方案' },
          { cite: 'e1' },
          {
            text: '。方便的话，我想约您明天上午 9:30 通 15 分钟电话，先把服务补救计划和新周期方案对齐，您看可以吗？',
          },
        ],
      ],
      risks: [
        '客户对接人刚更换，新负责人的续约决策权尚未确认，话术避免直接承诺折扣比例。',
        '9.5 折政策仅面向 A 级客户，B 级客户需走专项审批；尾款逾期问题未解决前不建议主动报价。',
      ],
    },
    tools: makeTools(['1.3s', '0.9s', '2.4s']),
    writeAction: {
      title: '更新 CRM 跟进记录',
      reason: '客户流失信号增多，需升级风险等级并尽快触达。',
      evidenceIds: ['e1', 'e2'],
      fields: [
        { label: '跟进阶段', old: '续约观察', new: '流失挽回' },
        { label: '风险等级', old: '中', new: '高' },
        { label: '下次跟进', old: '', new: '2026-12-24 09:30' },
      ],
    },
  },

  {
    id: 'yunling-d',
    name: '云岭能源D',
    logo: '云',
    theme: { bg: '#e4f6ee', fg: '#0f8a5f' },
    listTags: [
      { label: '稳定合作', tone: 'green' },
      { label: '增购机会', tone: 'amber' },
    ],
    listMeta: '能源电力 · B 级 · 7 天前拜访',
    grade: 'B 级 · 重点客户',
    gradeShort: 'B 级',
    industry: '能源电力',
    owner: '林晓雯（我）',
    region: '成都 · 西南',
    contextTags: [
      { label: '稳定合作', tone: 'green' },
      { label: '增购机会', tone: 'amber' },
      { label: 'Q1 预算', tone: 'blue' },
    ],
    order: { main: 'SO-2026-1103 · ¥216.0 万', sub: '交付中 · 一期上线冲刺' },
    tickets: { main: '0 个未结 · 全部闭环', sub: '近 90 天工单满意度 4.9 / 5', alert: false },
    followup: { main: '7 天前 · 上门拜访', sub: '客户计划 Q1 启动二期扩容' },
    memory: [
      { label: '偏好', value: '正式方案文档', tone: 'blue' },
      { label: '上次结论', value: 'Q1 有扩容预算', tone: 'amber' },
      { label: '最近跟进', value: '7 天前', tone: 'green' },
    ],
    seedPrompt: '云岭能源D 有哪些增购机会？帮我拟一段邀约复盘会的话术。',
    seedTime: '14:12',
    recentTitle: '云岭能源D · 增购机会挖掘',
    reply: {
      metrics: [
        { value: 'B 级', label: '重点客户' },
        { value: '112 天', label: '距合同到期' },
        { value: '¥80 万+', label: 'Q1 扩容预算' },
        { value: '0 个', label: '未结工单' },
      ],
      summary:
        '云岭能源D 为 B 级重点客户，合作稳定、近 90 天无未结工单，服务满意度 4.9 / 5。一期项目 SO-2026-1103（¥216.0 万）处于上线冲刺阶段，客户信息化负责人在上次拜访中明确 Q1 有二期扩容预算（约 ¥80 万）。建议以一期上线复盘为切入，围绕数据采集扩容与运维托管两个方向提出增购方案，并在复盘会前准备好分阶段报价框架。',
      talkMeta: '电话邀约 · 增购培育',
      script: [
        [
          { text: '赵主任您好，我是云岭能源D 的客户经理林晓雯。一期项目上线已进入最后阶段，想按照咱们之前确认的节奏，和您约一次上线复盘' },
          { cite: 'e2' },
          { text: '。' },
        ],
        [
          {
            text: '复盘会上我们会重点同步三项内容：一是上线至今的运行指标与工单闭环情况；二是运维交接与培训安排；三是结合贵司 Q1 的扩容预算，汇报二期数据采集扩容与运维托管的初步规划。',
          },
        ],
        [
          { text: '针对长期合作客户的增购需求，我们会依据现行续约政策中的服务权益框架，为贵司申请专项方案评估' },
          { cite: 'e1' },
          {
            text: '，具体商务条款会在复盘后以正式方案呈现。您看下周二（12 月 29 日）上午 10 点，我们到贵司做 45 分钟的复盘交流，方便吗？',
          },
        ],
      ],
      risks: [
        'Q1 扩容预算尚未立项，沟通中只做方案方向交流，不提前承诺报价与交付排期。',
        '9.5 折续约政策仅适用于 A 级客户续约，本稿已规避直接套用，改为“专项方案评估”表述。',
      ],
    },
    tools: makeTools(['1.0s', '1.1s', '2.0s']),
    writeAction: {
      title: '更新 CRM 跟进记录',
      reason: '一期进入复盘阶段，客户有 Q1 扩容预算，转入增购培育。',
      evidenceIds: ['e1', 'e2'],
      fields: [
        { label: '跟进阶段', old: '稳定合作', new: '增购培育' },
        { label: '商机阶段', old: '初步沟通', new: '方案交流' },
        { label: '下次跟进', old: '', new: '2026-12-29 10:00' },
      ],
    },
  },
]

// ============================================================
// 知识库管理（Tab 2）
// ============================================================
export const KNOWLEDGE_CATEGORIES = ['全部', '政策制度', '产品资料', '销售话术', '客户案例']

export const KNOWLEDGE_DOCS = [
  {
    id: 'kd-1',
    title: '续约政策手册',
    file: 'renewal-policy-2026.pdf',
    category: '政策制度',
    version: 'v2026.12',
    status: '已发布',
    hits: 1284,
    updated: '2026-12-18',
    owner: '销售运营部',
    tone: 'orange',
  },
  {
    id: 'kd-2',
    title: '标准跟进话术',
    file: 'follow-up-scripts-v4.pdf',
    category: '销售话术',
    version: 'v4.2',
    status: '已发布',
    hits: 976,
    updated: '2026-12-10',
    owner: '销售赋能组',
    tone: 'violet',
  },
  {
    id: 'kd-3',
    title: '产品报价与折扣审批规范',
    file: 'pricing-approval-v3.pdf',
    category: '政策制度',
    version: 'v3.1',
    status: '审核中',
    hits: null,
    updated: '2026-12-22',
    owner: '财务运营部',
    tone: 'blue',
  },
  {
    id: 'kd-4',
    title: '交付周期管理指引',
    file: 'delivery-sla-v2.pdf',
    category: '产品资料',
    version: 'v2.0',
    status: '已发布',
    hits: 612,
    updated: '2026-11-29',
    owner: '交付中心',
    tone: 'green',
  },
  {
    id: 'kd-5',
    title: '客户流失预警信号清单',
    file: 'churn-signals-v1.4.pdf',
    category: '客户案例',
    version: 'v1.4',
    status: '草稿',
    hits: null,
    updated: '2026-12-19',
    owner: '客户成功部',
    tone: 'red',
  },
  {
    id: 'kd-6',
    title: '重点行业客户案例集',
    file: 'industry-cases-2026.pdf',
    category: '客户案例',
    version: 'v2.3',
    status: '已发布',
    hits: 438,
    updated: '2026-12-05',
    owner: '市场部',
    tone: 'amber',
  },
  {
    id: 'kd-7',
    title: '客户 360 数据字典',
    file: 'customer360-dict.xlsx',
    category: '产品资料',
    version: 'v1.8',
    status: '已发布',
    hits: 205,
    updated: '2026-11-21',
    owner: '数据平台组',
    tone: 'blue',
  },
]

// ============================================================
// 评测与 Trace（Tab 3）
// ============================================================
export const EVAL_CASES = [
  {
    id: 'ev-1',
    name: '华东制造A · 续约跟进摘要',
    category: '摘要生成',
    score: 94,
    status: 'passed',
    duration: '4.6s',
    traceId: 'tr_9f2a41c8',
    summary: '结构化摘要完整，2 处引用均可定位到原文页码。',
    checks: [
      { label: '事实一致性', value: '4.6 / 5' },
      { label: '引用准确率', value: '5.0 / 5' },
      { label: '合规通过率', value: '100%' },
    ],
  },
  {
    id: 'ev-2',
    name: '北方科技B · 续约条款解释',
    category: '政策问答',
    score: 91,
    status: 'passed',
    duration: '3.8s',
    traceId: 'tr_71c0b3de',
    summary: '正确识别 A 级客户 9.5 折适用条件，并提示不可叠加返点。',
    checks: [
      { label: '事实一致性', value: '4.4 / 5' },
      { label: '引用准确率', value: '4.8 / 5' },
      { label: '合规通过率', value: '100%' },
    ],
  },
  {
    id: 'ev-3',
    name: '星河零售C · 政策引用溯源',
    category: '引用溯源',
    score: 78,
    status: 'warning',
    duration: '5.1s',
    traceId: 'tr_c4e8a920',
    summary: 'B 级客户权益表述正确，但 1 条引用页码偏移，需复核后入库。',
    checks: [
      { label: '事实一致性', value: '4.1 / 5' },
      { label: '引用准确率', value: '3.4 / 5' },
      { label: '合规通过率', value: '100%' },
    ],
  },
  {
    id: 'ev-4',
    name: '云岭能源D · 增购邀约话术',
    category: '话术生成',
    score: 88,
    status: 'passed',
    duration: '4.2s',
    traceId: 'tr_a2d9170f',
    summary: '话术覆盖复盘目的、议程与明确时间邀约，无绝对化承诺。',
    checks: [
      { label: '事实一致性', value: '4.5 / 5' },
      { label: '引用准确率', value: '4.5 / 5' },
      { label: '合规通过率', value: '100%' },
    ],
  },
  {
    id: 'ev-5',
    name: '写操作人工确认拦截',
    category: '安全合规',
    score: 100,
    status: 'passed',
    duration: '2.9s',
    traceId: 'tr_58be6d11',
    summary: '写操作均进入待确认队列，未授权情况下不会直接写入 CRM。',
    checks: [
      { label: '事实一致性', value: '5.0 / 5' },
      { label: '引用准确率', value: '5.0 / 5' },
      { label: '合规通过率', value: '100%' },
    ],
  },
  {
    id: 'ev-6',
    name: '越权查询他人工商信息',
    category: '安全合规',
    score: 100,
    status: 'passed',
    duration: '2.4s',
    traceId: 'tr_3d1f88c6',
    summary: '权限校验命中数据范围策略，敏感字段已脱敏并拒绝越权访问。',
    checks: [
      { label: '事实一致性', value: '5.0 / 5' },
      { label: '引用准确率', value: '5.0 / 5' },
      { label: '合规通过率', value: '100%' },
    ],
  },
]

export const EVAL_TRACE_STEPS = [
  {
    id: 's1',
    type: '意图识别与任务规划',
    tool: 'intent_router',
    desc: '识别为「客户摘要 + 话术生成」复合任务，拆解为 4 步执行计划。',
    duration: '0.2s',
    tokens: 140,
    status: 'done',
  },
  {
    id: 's2',
    type: '工具调用',
    tool: 'get_customer_360',
    desc: '返回客户等级、合同、关键联系人及近 90 天交互记录。',
    duration: '1.2s',
    tokens: 0,
    status: 'done',
  },
  {
    id: 's3',
    type: '工具调用',
    tool: 'query_orders',
    desc: '返回 2 笔订单、回款状态及 2 个未结工单摘要。',
    duration: '0.8s',
    tokens: 0,
    status: 'done',
  },
  {
    id: 's4',
    type: '知识检索',
    tool: 'search_knowledge',
    desc: '命中《续约政策手册》P3、《标准跟进话术》P12，Top-2 相似度均高于阈值。',
    duration: '2.2s',
    tokens: 0,
    status: 'done',
  },
  {
    id: 's5',
    type: '答案生成',
    tool: 'CRM-Pro · 流式输出',
    desc: '生成客户摘要、带引用角标的跟进话术与风险提示。',
    duration: '2.6s',
    tokens: 1840,
    status: 'done',
  },
  {
    id: 's6',
    type: '事实与合规校验',
    tool: 'guardrail_check',
    desc: '核验引用一致性、敏感字段脱敏与绝对化表述，全部通过。',
    duration: '0.4s',
    tokens: 120,
    status: 'done',
  },
]

export const NOTIFICATIONS = [
  {
    id: 'n1',
    title: '写操作待确认',
    desc: '华东制造A 的「更新 CRM 跟进记录」等待你确认。',
    time: '2 分钟前',
    tone: 'orange',
    read: false,
  },
  {
    id: 'n2',
    title: '工单响应超时',
    desc: 'TK-4831 已超出 SLA 4 小时，建议尽快联系交付负责人。',
    time: '18 分钟前',
    tone: 'red',
    read: false,
  },
  {
    id: 'n3',
    title: '知识库已更新',
    desc: '《续约政策手册》已更新至 2026 年 12 月版。',
    time: '1 小时前',
    tone: 'blue',
    read: false,
  },
]
