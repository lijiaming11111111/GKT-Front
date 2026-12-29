<script setup>
import { ref, computed } from 'vue'
import {
  Upload,
  Search,
  RefreshCw,
  BookOpen,
  MessageCircle,
  PackageSearch,
  BriefcaseBusiness,
  FileText,
  CheckCircle2,
  Clock,
  Eye,
  ChevronRight,
  Sparkles,
  Database,
  LockKeyhole,
} from 'lucide-vue-next'
import { KNOWLEDGE_DOCS, KNOWLEDGE_CATEGORIES } from '@/data/mock'
import { useToast } from '@/composables/useToast'

const { push: toast } = useToast()

const docs = ref(KNOWLEDGE_DOCS.map((doc) => ({ ...doc })))
const keyword = ref('')
const activeCategory = ref('全部')

const CATEGORY_ICONS = {
  政策制度: BookOpen,
  销售话术: MessageCircle,
  产品资料: PackageSearch,
  客户案例: BriefcaseBusiness,
}

const filteredDocs = computed(() => {
  const key = keyword.value.trim().toLowerCase()
  return docs.value.filter((doc) => {
    const inCategory = activeCategory.value === '全部' || doc.category === activeCategory.value
    if (!inCategory) return false
    if (!key) return true
    return `${doc.title} ${doc.file} ${doc.category} ${doc.owner}`.toLowerCase().includes(key)
  })
})

const pendingDocs = computed(() => docs.value.filter((doc) => doc.status === '审核中'))

function countOf(category) {
  if (category === '全部') return docs.value.length
  return docs.value.filter((doc) => doc.category === category).length
}

function statusClass(status) {
  if (status === '已发布') return 'published'
  if (status === '审核中') return 'review'
  return 'draft'
}

function hitsText(hits) {
  return hits === null ? '—' : hits.toLocaleString('en-US')
}

function viewDoc(doc) {
  toast({ message: `静态原型：打开《${doc.title}》原文预览`, tone: 'info' })
}

function approveDoc(doc) {
  doc.status = '已发布'
  doc.updated = '2026-12-23'
  toast({ message: `《${doc.title}》已通过审核并发布`, tone: 'success' })
}

function onUpload() {
  toast({ message: '静态原型：「上传文档」为 Mock 入口，未接后端', tone: 'info' })
}

function onSync() {
  toast({ message: '知识源已同步：3 个数据源均为最新状态', tone: 'success' })
}
</script>

<template>
  <div class="page-scroll">
    <div class="page">
      <header class="page-head">
        <div>
          <div class="eyebrow">KNOWLEDGE BASE</div>
          <h1>知识库管理</h1>
          <p>统一管理政策制度、产品资料与优秀话术，为 AI 回答提供可溯源、可审计的依据。</p>
        </div>
        <div class="head-actions">
          <button type="button" class="btn ghost" @click="onSync">
            <RefreshCw :size="14" />
            同步数据源
          </button>
          <button type="button" class="btn primary" @click="onUpload">
            <Upload :size="14" />
            上传文档
          </button>
        </div>
      </header>

      <div class="kb-layout">
        <section class="kb-main card">
          <div class="kb-toolbar">
            <div class="kb-search">
              <Search :size="14" />
              <input v-model="keyword" type="text" placeholder="搜索文档名称、文件名或维护部门" />
            </div>
            <div class="kb-cats">
              <button
                v-for="cat in KNOWLEDGE_CATEGORIES"
                :key="cat"
                type="button"
                class="cat-pill"
                :class="{ active: activeCategory === cat }"
                @click="activeCategory = cat"
              >
                {{ cat }}
                <span>{{ countOf(cat) }}</span>
              </button>
            </div>
          </div>

          <div class="table-wrap">
            <table class="doc-table">
              <thead>
                <tr>
                  <th>文档名称</th>
                  <th>分类</th>
                  <th>版本</th>
                  <th>状态</th>
                  <th class="num">近 30 天引用</th>
                  <th>更新时间</th>
                  <th class="op">操作</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="doc in filteredDocs" :key="doc.id">
                  <td>
                    <div class="doc-cell">
                      <span class="doc-icon" :class="`tone-${doc.tone}`">
                        <component :is="CATEGORY_ICONS[doc.category] || FileText" :size="15" />
                      </span>
                      <div class="doc-text">
                        <strong>{{ doc.title }}</strong>
                        <span>{{ doc.file }} · {{ doc.owner }}</span>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span class="cat-text">{{ doc.category }}</span>
                  </td>
                  <td>
                    <span class="version-text">{{ doc.version }}</span>
                  </td>
                  <td>
                    <span class="status-pill" :class="statusClass(doc.status)">
                      <span class="sp-dot"></span>
                      {{ doc.status }}
                    </span>
                  </td>
                  <td class="num">
                    <span class="hits">{{ hitsText(doc.hits) }}</span>
                  </td>
                  <td>
                    <span class="date-text">{{ doc.updated }}</span>
                  </td>
                  <td class="op">
                    <button type="button" class="row-link" @click="viewDoc(doc)">
                      <Eye :size="13" />
                      查看
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>

            <div v-if="!filteredDocs.length" class="table-empty">
              <FileText :size="22" />
              <p>没有匹配的文档</p>
              <span>调整搜索关键词或分类后重试</span>
            </div>
          </div>

          <footer class="kb-foot">
            <span>共 {{ filteredDocs.length }} 篇文档 · 引用数据每日更新</span>
            <span class="kb-foot-note">
              <LockKeyhole :size="11" />
              仅已发布文档会进入 AI 检索范围
            </span>
          </footer>
        </section>

        <aside class="kb-side">
          <section class="side-card card">
            <header class="side-head">
              <div class="side-title">
                <span class="side-icon amber"><Clock :size="14" /></span>
                <h3>待审核</h3>
                <span class="side-count">{{ pendingDocs.length }}</span>
              </div>
              <span class="side-hint">审核通过后方可被引用</span>
            </header>
            <div v-if="pendingDocs.length" class="pending-list">
              <div v-for="doc in pendingDocs" :key="doc.id" class="pending-item">
                <div class="pending-top">
                  <strong>{{ doc.title }}</strong>
                  <span class="status-pill review"><span class="sp-dot"></span>审核中</span>
                </div>
                <p>{{ doc.file }} · {{ doc.version }} · {{ doc.owner }}</p>
                <div class="pending-actions">
                  <button type="button" class="mini-btn primary" @click="approveDoc(doc)">
                    <CheckCircle2 :size="12" />
                    通过并发布
                  </button>
                  <button type="button" class="mini-btn" @click="viewDoc(doc)">
                    <Eye :size="12" />
                    查看原文
                  </button>
                </div>
              </div>
            </div>
            <div v-else class="side-empty">
              <CheckCircle2 :size="18" />
              <span>所有文档均已处理</span>
            </div>
          </section>

          <section class="side-card card">
            <header class="side-head">
              <div class="side-title">
                <span class="side-icon blue"><Database :size="14" /></span>
                <h3>知识源同步</h3>
              </div>
              <span class="sync-ok">运行正常</span>
            </header>
            <ul class="source-list">
              <li>
                <span class="source-dot"></span>
                <div>
                  <strong>CRM 客户与订单</strong>
                  <p>实时同步 · 最近 1 分钟前</p>
                </div>
                <span class="source-state">已同步</span>
              </li>
              <li>
                <span class="source-dot"></span>
                <div>
                  <strong>工单与服务记录</strong>
                  <p>每 5 分钟同步 · 最近 3 分钟前</p>
                </div>
                <span class="source-state">已同步</span>
              </li>
              <li>
                <span class="source-dot"></span>
                <div>
                  <strong>企业文档库</strong>
                  <p>增量同步 · 最近 12 分钟前</p>
                </div>
                <span class="source-state">已同步</span>
              </li>
            </ul>
          </section>

          <section class="tip-card">
            <span class="tip-icon"><Sparkles :size="14" /></span>
            <div>
              <strong>知识小贴士</strong>
              <p>文档标题与页眉保持清晰，有助于引用角标精确定位到页码。</p>
            </div>
            <ChevronRight :size="14" class="tip-arrow" />
          </section>
        </aside>
      </div>
    </div>
  </div>
</template>

<style scoped>
.page-scroll {
  height: 100%;
  overflow-y: auto;
}

.page {
  max-width: 1360px;
  margin: 0 auto;
  padding: 22px 24px 30px;
}

.page-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 18px;
  margin-bottom: 16px;
}

.eyebrow {
  font-size: 10.5px;
  font-weight: 700;
  letter-spacing: 0.13em;
  color: var(--brand-600);
}

.page-head h1 {
  margin-top: 3px;
  font-size: 23px;
  font-weight: 700;
  color: var(--ink-900);
  letter-spacing: 0.01em;
}

.page-head p {
  margin-top: 4px;
  font-size: 12.8px;
  color: var(--ink-500);
}

.head-actions {
  flex: none;
  display: flex;
  gap: 8px;
}

.btn {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 34px;
  padding: 0 12px;
  border-radius: 9px;
  font-size: 12.5px;
  font-weight: 600;
  white-space: nowrap;
  transition: background 0.15s, border-color 0.15s, color 0.15s, filter 0.15s, transform 0.15s;
}

.btn.ghost {
  border: 1px solid var(--line-strong);
  background: #101b30;
  color: var(--ink-700);
}

.btn.ghost:hover {
  border-color: rgba(96, 165, 250, 0.45);
  background: var(--brand-50);
  color: var(--brand-700);
}

.btn.primary {
  background: linear-gradient(135deg, #4f94ff 0%, #3379f0 55%, #2362d8 100%);
  color: #fff;
  box-shadow: 0 7px 15px -9px rgba(47, 118, 240, 0.72), inset 0 1px 0 rgba(255, 255, 255, 0.24);
}

.btn.primary:hover {
  filter: brightness(1.04);
  transform: translateY(-1px);
}

.card {
  background: #0d172a;
  border: 1px solid #1c2a42;
  border-radius: var(--r-lg);
  box-shadow: var(--shadow-md);
}

.kb-layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 300px;
  gap: 14px;
  align-items: start;
}

.kb-main {
  min-width: 0;
  overflow: hidden;
}

.kb-toolbar {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  padding: 13px 14px;
  border-bottom: 1px solid var(--line-soft);
}

.kb-search {
  flex: 1;
  min-width: 210px;
  height: 34px;
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 0 10px;
  border-radius: 9px;
  background: #0a1324;
  border: 1px solid var(--line-soft);
  color: var(--ink-400);
  transition: background 0.15s, border-color 0.15s, box-shadow 0.15s;
}

.kb-search:focus-within {
  background: #0b1629;
  border-color: rgba(96, 165, 250, 0.55);
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.14);
}

.kb-search input {
  flex: 1;
  min-width: 0;
  height: 100%;
  border: 0;
  outline: none;
  background: transparent;
  font-size: 12.2px;
  color: var(--ink-800);
}

.kb-search input::placeholder {
  color: var(--ink-400);
}

.kb-cats {
  display: flex;
  align-items: center;
  gap: 5px;
  flex-wrap: wrap;
}

.cat-pill {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  height: 30px;
  padding: 0 9px;
  border-radius: 8px;
  color: var(--ink-600);
  font-size: 12px;
  font-weight: 500;
  white-space: nowrap;
  transition: background 0.14s, color 0.14s;
}

.cat-pill span {
  font-family: var(--font-mono);
  font-size: 10px;
  color: var(--ink-400);
}

.cat-pill:hover {
  background: #15233a;
  color: var(--ink-900);
}

.cat-pill.active {
  background: var(--brand-50);
  color: var(--brand-700);
  font-weight: 600;
}

.cat-pill.active span {
  color: var(--brand-600);
}

.table-wrap {
  overflow-x: auto;
}

.doc-table {
  width: 100%;
  border-collapse: collapse;
  min-width: 760px;
}

.doc-table th {
  padding: 9px 12px;
  text-align: left;
  font-size: 10.8px;
  font-weight: 600;
  color: var(--ink-400);
  background: #0a1323;
  border-bottom: 1px solid var(--line-soft);
  white-space: nowrap;
  letter-spacing: 0.02em;
}

.doc-table td {
  padding: 10px 12px;
  border-bottom: 1px solid var(--line-soft);
  vertical-align: middle;
  font-size: 12px;
  color: var(--ink-700);
}

.doc-table tbody tr {
  transition: background 0.14s;
}

.doc-table tbody tr:hover {
  background: #0f1b30;
}

.doc-table tbody tr:last-child td {
  border-bottom: 0;
}

.num {
  text-align: right !important;
}

.op {
  text-align: right !important;
  width: 82px;
  white-space: nowrap;
}

.doc-cell {
  display: flex;
  align-items: center;
  gap: 9px;
  min-width: 240px;
}

.doc-icon {
  width: 32px;
  height: 32px;
  flex: none;
  display: grid;
  place-items: center;
  border-radius: 9px;
}

.doc-icon.tone-orange {
  background: var(--brand-50);
  color: var(--brand-600);
}

.doc-icon.tone-violet {
  background: var(--violet-50);
  color: var(--violet);
}

.doc-icon.tone-blue {
  background: var(--blue-50);
  color: var(--blue);
}

.doc-icon.tone-green {
  background: var(--green-50);
  color: var(--green);
}

.doc-icon.tone-red {
  background: var(--red-50);
  color: var(--red);
}

.doc-icon.tone-amber {
  background: var(--amber-50);
  color: var(--amber);
}

.doc-text {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 1px;
}

.doc-text strong {
  font-size: 12.8px;
  font-weight: 600;
  color: var(--ink-900);
  white-space: nowrap;
}

.doc-text span {
  font-size: 10.8px;
  color: var(--ink-500);
  white-space: nowrap;
}

.cat-text {
  color: var(--ink-600);
  white-space: nowrap;
}

.version-text {
  font-family: var(--font-mono);
  font-size: 11px;
  color: var(--ink-600);
  white-space: nowrap;
}

.status-pill {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  height: 21px;
  padding: 0 7px;
  border-radius: 99px;
  font-size: 10.5px;
  font-weight: 600;
  white-space: nowrap;
}

.sp-dot {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: currentColor;
}

.status-pill.published {
  background: var(--green-50);
  color: var(--green);
}

.status-pill.review {
  background: var(--amber-50);
  color: var(--amber);
}

.status-pill.draft {
  background: rgba(148, 163, 184, 0.14);
  color: var(--ink-500);
}

.hits {
  font-family: var(--font-mono);
  font-size: 11.5px;
  font-weight: 600;
  color: var(--ink-800);
}

.date-text {
  font-family: var(--font-mono);
  font-size: 11px;
  color: var(--ink-500);
  white-space: nowrap;
}

.row-link {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  padding: 4px 6px;
  border-radius: 6px;
  font-size: 11.5px;
  font-weight: 500;
  color: var(--brand-700);
  white-space: nowrap;
  transition: background 0.14s;
}

.row-link:hover {
  background: var(--brand-50);
}

.table-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 42px 16px;
  color: var(--ink-400);
}

.table-empty p {
  font-size: 13px;
  font-weight: 600;
  color: var(--ink-600);
}

.table-empty span {
  font-size: 11.5px;
}

.kb-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 10px 14px;
  border-top: 1px solid var(--line-soft);
  background: #0a1324;
  font-size: 11px;
  color: var(--ink-500);
}

.kb-foot-note {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.kb-side {
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-width: 0;
}

.side-card {
  padding: 13px;
}

.side-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 9px;
}

.side-title {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
}

.side-icon {
  width: 24px;
  height: 24px;
  flex: none;
  display: grid;
  place-items: center;
  border-radius: 7px;
}

.side-icon.amber {
  background: var(--amber-50);
  color: var(--amber);
}

.side-icon.blue {
  background: var(--blue-50);
  color: var(--blue);
}

.side-title h3 {
  font-size: 12.8px;
  font-weight: 700;
  color: var(--ink-900);
  white-space: nowrap;
}

.side-count {
  display: inline-grid;
  place-items: center;
  min-width: 17px;
  height: 17px;
  padding: 0 5px;
  border-radius: 99px;
  background: var(--amber-50);
  color: var(--amber);
  font-family: var(--font-mono);
  font-size: 9.5px;
  font-weight: 700;
}

.side-hint {
  font-size: 10px;
  color: var(--ink-400);
  white-space: nowrap;
}

.pending-item {
  padding: 10px;
  border-radius: 10px;
  border: 1px solid rgba(251, 191, 36, 0.28);
  background: rgba(251, 191, 36, 0.07);
}

.pending-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 8px;
}

.pending-top strong {
  font-size: 12.5px;
  font-weight: 600;
  color: var(--ink-900);
  line-height: 1.45;
}

.pending-item p {
  margin-top: 3px;
  font-size: 10.8px;
  color: var(--ink-500);
  line-height: 1.5;
}

.pending-actions {
  display: flex;
  gap: 6px;
  margin-top: 9px;
}

.mini-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  height: 28px;
  padding: 0 9px;
  border-radius: 8px;
  border: 1px solid var(--line-strong);
  background: #101b30;
  color: var(--ink-700);
  font-size: 11.3px;
  font-weight: 600;
  white-space: nowrap;
  transition: border-color 0.15s, background 0.15s, color 0.15s, filter 0.15s;
}

.mini-btn:hover {
  border-color: rgba(96, 165, 250, 0.45);
  color: var(--brand-700);
}

.mini-btn.primary {
  background: linear-gradient(135deg, #4f94ff 0%, #3379f0 55%, #2362d8 100%);
  border-color: transparent;
  color: #fff;
  box-shadow: 0 6px 14px -9px rgba(47, 118, 240, 0.7);
}

.mini-btn.primary:hover {
  color: #fff;
  filter: brightness(1.06);
}

.side-empty {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 12px 4px;
  font-size: 11.5px;
  color: var(--ink-500);
}

.side-empty svg {
  color: var(--green);
}

.sync-ok {
  font-size: 10.3px;
  font-weight: 600;
  color: var(--green);
  white-space: nowrap;
}

.source-list {
  display: flex;
  flex-direction: column;
}

.source-list li {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: 8px 0;
}

.source-list li + li {
  border-top: 1px dashed var(--line-soft);
}

.source-dot {
  width: 6px;
  height: 6px;
  flex: none;
  margin-top: 5px;
  border-radius: 50%;
  background: #34d399;
  box-shadow: 0 0 0 2.5px rgba(52, 211, 153, 0.18);
}

.source-list div {
  flex: 1;
  min-width: 0;
}

.source-list strong {
  display: block;
  font-size: 12px;
  font-weight: 600;
  color: var(--ink-800);
  line-height: 1.45;
}

.source-list p {
  margin-top: 1px;
  font-size: 10.5px;
  color: var(--ink-500);
  line-height: 1.45;
}

.source-state {
  flex: none;
  font-size: 10.3px;
  font-weight: 600;
  color: var(--green);
  margin-top: 1px;
}

.tip-card {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: 12px;
  border-radius: 14px;
  border: 1px solid rgba(96, 165, 250, 0.24);
  background: linear-gradient(135deg, rgba(59, 130, 246, 0.14) 0%, rgba(59, 130, 246, 0.06) 100%);
}

.tip-icon {
  width: 26px;
  height: 26px;
  flex: none;
  display: grid;
  place-items: center;
  border-radius: 8px;
  background: #101b30;
  color: var(--brand-600);
  box-shadow: var(--shadow-xs);
}

.tip-card div {
  flex: 1;
  min-width: 0;
}

.tip-card strong {
  display: block;
  font-size: 12px;
  font-weight: 700;
  color: var(--ink-900);
}

.tip-card p {
  margin-top: 2px;
  font-size: 11px;
  line-height: 1.55;
  color: var(--ink-600);
}

.tip-arrow {
  flex: none;
  margin-top: 5px;
  color: var(--brand-600);
}

@media (max-width: 1180px) {
  .kb-layout {
    grid-template-columns: minmax(0, 1fr);
  }

  .kb-side {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}
</style>
