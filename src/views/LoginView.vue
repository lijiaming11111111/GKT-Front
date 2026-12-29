<script setup>
// ============================================================
// views/LoginView.vue —— 登录页（地址：/users/login）
// 结构：顶部栏（品牌 + 状态）+ 左侧品牌宣传区 + 右侧登录卡片 + 底部栏
// 只负责：显示登录表单、检查非空、调用 api/user.js 里的 login()。
// 登录成功后用 router.push 跳转到主页面 /。
// ============================================================

import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { login, createUser } from '@/api/user.js'

// Logo 图片：用 import 引入后，Vite 会自动处理图片路径并打包
import logo from '@/assets/logo.png'

// 图标：使用 lucide-vue-next 图标库（开源线性图标集）
import { User, Lock, Eye, EyeOff, Workflow, ChartLine, ShieldCheck } from 'lucide-vue-next'

// useRouter() 拿到路由实例，后面用它跳转页面
const router = useRouter()

// ---------- 页面状态 ----------

// 账号输入框的内容
const name = ref('')

// 密码输入框的内容
const password = ref('')

// 提示文字（校验不通过、登录失败时显示）
const tip = ref('')

// 提示是否为成功消息：true 显示绿色，false 显示红色
const tipOk = ref(false)

// 密码框是否显示明文：点右边的小眼睛切换
const showPassword = ref(false)

// 当前正在进行的操作：'' 空闲，'login' 正在登录，'create' 正在注册
// 用来防止重复点击，同时让按钮显示"登录中..."之类的文字
const pending = ref('')

// ---------- 登录按钮的处理函数 ----------

async function handleLogin() {
  // 正在请求中就忽略，避免重复提交
  if (pending.value) return

  // 只检查非空：账号或密码没填就提示，不发请求
  if (!name.value.trim() || !password.value) {
    tipOk.value = false
    tip.value = '请输入账号和密码'
    return
  }

  try {
    pending.value = 'login'
    // 等 login() 拿到后端 token（token 已由 api/user.js 存进 localStorage）
    await login(name.value, password.value)

    // 跳转到主页面 /（账号名已由 login() 存进 localStorage，主页面右上角会显示）
    tip.value = ''
    router.push('/')
  } catch (error) {
    tipOk.value = false
    tip.value = `登录失败：${error.message}`
    console.error(error)
  } finally {
    pending.value = ''
  }
}

// ---------- 注册用户按钮的处理函数 ----------

async function handleCreateUser() {
  // 正在请求中就忽略，避免重复提交
  if (pending.value) return

  // 和登录一样只检查非空：账号或密码没填就提示，不发请求
  if (!name.value.trim() || !password.value) {
    tipOk.value = false
    tip.value = '请输入账号和密码'
    return
  }

  try {
    pending.value = 'create'
    // 调用 api 里的注册函数，把输入框里的账号密码发给后端
    await createUser(name.value, password.value)

    // 注册成功：显示绿色提示，用户再点"登录"即可
    tipOk.value = true
    tip.value = '注册成功，请点击登录'
  } catch (error) {
    tipOk.value = false
    tip.value = `注册失败：${error.message}`
    console.error(error)
  } finally {
    pending.value = ''
  }
}
</script>

<template>
  <div class="login-page">
    <!-- 背景装饰：柔和光晕（缓慢漂浮） -->
    <div class="bg-orb orb-1"></div>
    <div class="bg-orb orb-2"></div>

    <!-- 底部动态波浪：三层不同速度和方向，形成水波层次感 -->
    <div class="bg-waves" aria-hidden="true">
      <svg class="wave wave-back" viewBox="0 0 2880 200" preserveAspectRatio="none">
        <path
          d="M0,110 C240,50 480,170 720,110 C960,50 1200,170 1440,110 C1680,50 1920,170 2160,110 C2400,50 2640,170 2880,110 V200 H0 Z"
        />
      </svg>
      <svg class="wave wave-mid" viewBox="0 0 2880 200" preserveAspectRatio="none">
        <path
          d="M0,130 C240,80 480,180 720,130 C960,80 1200,180 1440,130 C1680,80 1920,180 2160,130 C2400,80 2640,180 2880,130 V200 H0 Z"
        />
      </svg>
      <svg class="wave wave-front" viewBox="0 0 2880 200" preserveAspectRatio="none">
        <path
          d="M0,150 C240,110 480,190 720,150 C960,110 1200,190 1440,150 C1680,110 1920,190 2160,150 C2400,110 2640,190 2880,150 V200 H0 Z"
        />
      </svg>
    </div>

    <!-- 从底部向上漂浮的粒子 -->
    <span v-for="n in 8" :key="n" class="particle" :class="`particle-${n}`" aria-hidden="true"></span>

    <!-- ============ 顶部栏 ============ -->
    <header class="topbar">
      <div class="topbar-brand">
        <!-- 透明底 Logo，用 CSS 滤镜转成白色以便在深色背景上显示 -->
        <img :src="logo" alt="GKT" class="topbar-logo" />
        <span class="topbar-name">GKT CRM</span>
      </div>
      <div class="topbar-status">
        <span class="status-dot"></span>
        系统运行正常
      </div>
    </header>

    <!-- ============ 主体：左侧品牌区 + 右侧登录卡片 ============ -->
    <main class="hero">
      <!-- 左侧：品牌宣传 -->
      <section class="hero-copy">
        <span class="hero-tag fade-up d1"><i></i>客户关系管理平台</span>

        <h1 class="fade-up d2">
          数智驱动客户经营<br />
          <span class="grad-text">让增长有迹可循</span>
        </h1>

        <p class="hero-desc fade-up d3">
          从线索获取、商机跟进到报价成交，GKT CRM 帮助企业构建全流程数字化销售管理体系，
          让每一次客户沟通都转化为可衡量的业绩增长。
        </p>

        <ul class="hero-features fade-up d4">
          <li>
            <span class="feature-icon" aria-hidden="true">
              <Workflow :size="20" />
            </span>
            <div class="feature-text">
              <strong>全流程商机管理</strong>
              <span>线索、商机、报价、订单全链路数字化闭环</span>
            </div>
          </li>
          <li>
            <span class="feature-icon" aria-hidden="true">
              <ChartLine :size="20" />
            </span>
            <div class="feature-text">
              <strong>智能数据洞察</strong>
              <span>实时销售漏斗与业绩看板，辅助经营决策</span>
            </div>
          </li>
          <li>
            <span class="feature-icon" aria-hidden="true">
              <ShieldCheck :size="20" />
            </span>
            <div class="feature-text">
              <strong>安全保障</strong>
              <span>细粒度权限管控，数据全程加密传输</span>
            </div>
          </li>
        </ul>
      </section>

      <!-- 右侧：登录卡片（外面包一层用于漂浮动画和光晕） -->
      <div class="login-wrap">
        <div class="login-card">
          <!-- 卡片顶部的流光装饰条 -->
          <span class="card-accent" aria-hidden="true"></span>

          <!-- 卡片头部 -->
          <div class="card-head">
            <div class="card-brand">
              <img :src="logo" alt="GKT" class="card-logo" />
              <span class="card-badge">安全登录</span>
            </div>
            <h2>欢迎登录</h2>
            <p>登录您的 GKT CRM 账户，开启高效客户管理</p>
          </div>

          <form class="login-form" @submit.prevent="handleLogin">
            <!-- 账号 -->
            <div class="field">
              <label for="login-name">账号</label>
              <div class="input-wrap">
                <User class="field-icon" :size="16" aria-hidden="true" />
                <input
                  id="login-name"
                  v-model="name"
                  type="text"
                  placeholder="请输入账号"
                  autocomplete="username"
                />
              </div>
            </div>

            <!-- 密码 -->
            <div class="field">
              <label for="login-password">密码</label>
              <div class="input-wrap">
                <Lock class="field-icon" :size="16" aria-hidden="true" />
                <input
                  id="login-password"
                  v-model="password"
                  class="has-toggle"
                  :type="showPassword ? 'text' : 'password'"
                  placeholder="请输入密码（8-32位）"
                  autocomplete="current-password"
                />
                <!-- 小眼睛：切换密码显示/隐藏 -->
                <button
                  type="button"
                  class="toggle-password"
                  :aria-label="showPassword ? '隐藏密码' : '显示密码'"
                  @click="showPassword = !showPassword"
                >
                  <EyeOff v-if="showPassword" :size="16" aria-hidden="true" />
                  <Eye v-else :size="16" aria-hidden="true" />
                </button>
              </div>
            </div>

            <button type="submit" class="btn-primary" :disabled="pending !== ''">
              {{ pending === 'login' ? '登录中...' : '登录' }}
            </button>
          </form>

          <!-- 提示信息；tip 为空时什么也不显示 -->
          <p v-if="tip" class="tip" :class="{ ok: tipOk }">{{ tip }}</p>

          <div class="form-divider"><span>或</span></div>

          <button
            type="button"
            class="btn-secondary"
            :disabled="pending !== ''"
            @click="handleCreateUser"
          >
            {{ pending === 'create' ? '注册中...' : '注册用户' }}
          </button>

          <p class="card-note">
            登录即表示您已阅读并同意 <span>服务条款</span> 与 <span>隐私政策</span>
          </p>
        </div>
      </div>
    </main>

    <!-- ============ 底部栏 ============ -->
    <footer class="page-footer">
      <span>© GKT CRM · 客户关系管理系统</span>
      <span>数据全程加密传输</span>
    </footer>
  </div>
</template>

<style scoped>
/* ============================================================
   整页背景：深蓝渐变 + 网格 + 波浪 + 粒子
   ============================================================ */
.login-page {
  position: relative;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  padding: 0 clamp(24px, 4vw, 64px);
  overflow: hidden;
  box-sizing: border-box;
  /* 深蓝渐变：蓝色代表安全、可信、稳重，偏冷的深色调带科技感 */
  background:
    radial-gradient(1000px 600px at 15% 10%, rgba(56, 132, 255, 0.28), transparent 60%),
    radial-gradient(800px 500px at 85% 90%, rgba(34, 211, 238, 0.14), transparent 60%),
    linear-gradient(135deg, #071426 0%, #0c2544 50%, #123a6b 100%);
}

/* 背景网格：淡淡的科技感线条，从中心向四周渐隐 */
.login-page::before {
  content: '';
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(rgba(255, 255, 255, 0.045) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255, 255, 255, 0.045) 1px, transparent 1px);
  background-size: 48px 48px;
  -webkit-mask-image: radial-gradient(ellipse at center, #000 25%, transparent 78%);
  mask-image: radial-gradient(ellipse at center, #000 25%, transparent 78%);
  pointer-events: none;
}

/* 背景光晕球（缓慢漂浮） */
.bg-orb {
  position: absolute;
  border-radius: 50%;
  filter: blur(80px);
  pointer-events: none;
}

.orb-1 {
  width: 360px;
  height: 360px;
  top: -120px;
  left: -80px;
  background: #2563eb;
  opacity: 0.45;
  animation: orb-float-1 14s ease-in-out infinite alternate;
}

.orb-2 {
  width: 420px;
  height: 420px;
  right: -140px;
  bottom: -160px;
  background: #0ea5e9;
  opacity: 0.3;
  animation: orb-float-2 18s ease-in-out infinite alternate;
}

@keyframes orb-float-1 {
  from {
    transform: translate(0, 0) scale(1);
  }
  to {
    transform: translate(60px, 40px) scale(1.15);
  }
}

@keyframes orb-float-2 {
  from {
    transform: translate(0, 0) scale(1);
  }
  to {
    transform: translate(-50px, -30px) scale(1.1);
  }
}

/* ---------- 底部动态波浪 ---------- */
/* 每层波浪的 SVG 里画了两个周期（viewBox 宽 2880，一个周期 1440），
   宽度设成 200%，平移 50% 正好移动一个周期，首尾无缝衔接 */
.bg-waves {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 180px;
  overflow: hidden;
  pointer-events: none;
}

.wave {
  position: absolute;
  bottom: 0;
  left: 0;
  width: 200%;
  height: 100%;
  display: block;
  will-change: transform;
}

.wave-back {
  fill: rgba(37, 99, 235, 0.16);
  animation: wave-slide 22s linear infinite;
}

.wave-mid {
  fill: rgba(59, 130, 246, 0.14);
  animation: wave-slide 15s linear infinite;
}

.wave-front {
  fill: rgba(96, 165, 250, 0.12);
  animation: wave-slide-rev 11s linear infinite;
}

@keyframes wave-slide {
  from {
    transform: translateX(0);
  }
  to {
    transform: translateX(-50%);
  }
}

@keyframes wave-slide-rev {
  from {
    transform: translateX(-50%);
  }
  to {
    transform: translateX(0);
  }
}

/* ---------- 从底部上浮的粒子 ---------- */
.particle {
  position: absolute;
  bottom: -10px;
  border-radius: 50%;
  background: #93c5fd;
  opacity: 0;
  box-shadow: 0 0 8px rgba(96, 165, 250, 0.9);
  pointer-events: none;
  animation: particle-rise linear infinite;
}

.particle-1 { left: 6%;  width: 4px; height: 4px; animation-duration: 15s; animation-delay: 0s; }
.particle-2 { left: 18%; width: 3px; height: 3px; animation-duration: 19s; animation-delay: 4s; }
.particle-3 { left: 30%; width: 5px; height: 5px; animation-duration: 16s; animation-delay: 8s; }
.particle-4 { left: 44%; width: 3px; height: 3px; animation-duration: 21s; animation-delay: 2s; }
.particle-5 { left: 58%; width: 4px; height: 4px; animation-duration: 17s; animation-delay: 6s; }
.particle-6 { left: 70%; width: 3px; height: 3px; animation-duration: 20s; animation-delay: 10s; }
.particle-7 { left: 82%; width: 5px; height: 5px; animation-duration: 15s; animation-delay: 1s; }
.particle-8 { left: 93%; width: 4px; height: 4px; animation-duration: 18s; animation-delay: 7s; }

@keyframes particle-rise {
  0% {
    transform: translateY(0);
    opacity: 0;
  }
  10% {
    opacity: 0.85;
  }
  85% {
    opacity: 0.4;
  }
  100% {
    transform: translateY(-105vh);
    opacity: 0;
  }
}

/* ============================================================
   顶部栏
   ============================================================ */
.topbar {
  position: relative;
  z-index: 2;
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 78px;
  flex-shrink: 0;
}

.topbar-brand {
  display: flex;
  align-items: center;
  gap: 10px;
}

/* 透明底 Logo：保持原图配色，只加了淡淡的白色外发光让它在深色背景上更清楚 */
.topbar-logo {
  height: 46px;
  width: auto;
  display: block;
  filter: drop-shadow(0 0 10px rgba(255, 255, 255, 0.35));
}

.topbar-name {
  font-size: 17px;
  font-weight: 700;
  letter-spacing: 1.5px;
  color: #fff;
}

/* 右上角运行状态：绿点呼吸 */
.topbar-status {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 14px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.07);
  border: 1px solid rgba(255, 255, 255, 0.14);
  color: rgba(219, 234, 254, 0.85);
  font-size: 12px;
  letter-spacing: 0.5px;
}

.status-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #34d399;
  animation: status-pulse 2.2s ease-out infinite;
}

@keyframes status-pulse {
  0% {
    box-shadow: 0 0 0 0 rgba(52, 211, 153, 0.55);
  }
  70% {
    box-shadow: 0 0 0 7px rgba(52, 211, 153, 0);
  }
  100% {
    box-shadow: 0 0 0 0 rgba(52, 211, 153, 0);
  }
}

/* ============================================================
   主体：左文案 + 右卡片
   ============================================================ */
.hero {
  position: relative;
  z-index: 1;
  flex: 1;
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(340px, 400px);
  align-items: center;
  gap: clamp(32px, 5vw, 88px);
  width: 100%;
  max-width: 1180px;
  margin: 0 auto;
  padding: 20px 0 36px;
  box-sizing: border-box;
}

/* ---------- 左侧：品牌宣传 ---------- */
.hero-tag {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 14px;
  border-radius: 999px;
  background: rgba(59, 130, 246, 0.15);
  border: 1px solid rgba(96, 165, 250, 0.35);
  color: #bfdbfe;
  font-size: 12px;
  letter-spacing: 1.5px;
}

.hero-tag i {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #60a5fa;
  box-shadow: 0 0 8px rgba(96, 165, 250, 0.9);
}

.hero-copy h1 {
  margin: 22px 0 0;
  font-size: clamp(34px, 4.2vw, 54px);
  font-weight: 700;
  line-height: 1.24;
  letter-spacing: 1px;
  color: #fff;
}

.grad-text {
  background: linear-gradient(90deg, #38bdf8 0%, #60a5fa 50%, #a78bfa 100%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

.hero-desc {
  margin: 20px 0 0;
  max-width: 520px;
  font-size: 15px;
  line-height: 1.9;
  color: rgba(219, 234, 254, 0.72);
}

/* 三条核心能力 */
.hero-features {
  list-style: none;
  margin: 30px 0 0;
  padding: 0;
  max-width: 520px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.hero-features li {
  display: flex;
  align-items: flex-start;
  gap: 14px;
}

.feature-icon {
  flex-shrink: 0;
  width: 38px;
  height: 38px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #93c5fd;
  background: linear-gradient(135deg, rgba(59, 130, 246, 0.28), rgba(37, 99, 235, 0.1));
  border: 1px solid rgba(96, 165, 250, 0.35);
  box-sizing: border-box;
}

.feature-text strong {
  display: block;
  margin-bottom: 3px;
  font-size: 15px;
  font-weight: 600;
  color: #fff;
  letter-spacing: 0.5px;
}

.feature-text span {
  display: block;
  font-size: 13px;
  line-height: 1.6;
  color: rgba(191, 219, 254, 0.62);
}

/* ============================================================
   右侧：登录卡片（外层 .login-wrap 负责漂浮 + 背后旋转光晕）
   ============================================================ */
.login-wrap {
  position: relative;
  isolation: isolate;
  width: 100%;
  max-width: 400px;
  justify-self: end;
  /* 先淡入，随后持续轻微漂浮 */
  animation:
    card-in 0.45s ease-out,
    card-float 7s ease-in-out 0.45s infinite alternate;
}

/* 卡片背后的旋转光晕 */
.login-wrap::before {
  content: '';
  position: absolute;
  top: 50%;
  left: 50%;
  width: 112%;
  aspect-ratio: 1;
  transform: translate(-50%, -50%) rotate(0deg);
  border-radius: 50%;
  background: conic-gradient(#38bdf8, #2563eb, #7c3aed, #22d3ee, #38bdf8);
  filter: blur(55px);
  opacity: 0.42;
  z-index: -1;
  animation: halo-spin 14s linear infinite;
  pointer-events: none;
}

@keyframes halo-spin {
  from {
    transform: translate(-50%, -50%) rotate(0deg);
  }
  to {
    transform: translate(-50%, -50%) rotate(360deg);
  }
}

@keyframes card-in {
  from {
    opacity: 0;
    transform: translateY(14px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* 卡片轻微上下漂浮 */
@keyframes card-float {
  from {
    transform: translateY(0);
  }
  to {
    transform: translateY(-6px);
  }
}

.login-card {
  position: relative;
  z-index: 1;
  padding: 32px 34px 28px;
  box-sizing: border-box;
  background: #fff;
  border-radius: 20px;
  box-shadow:
    0 30px 70px -20px rgba(2, 12, 27, 0.65),
    0 0 0 1px rgba(255, 255, 255, 0.08);
  text-align: left;
}

/* 卡片描边：流动的蓝紫渐变光边（mask 挖空中间，只保留 2px 的边） */
.login-card::before {
  content: '';
  position: absolute;
  inset: 0;
  padding: 2px;
  border-radius: inherit;
  background: linear-gradient(
    115deg,
    #38bdf8 0%,
    #60a5fa 25%,
    #a78bfa 50%,
    #60a5fa 75%,
    #38bdf8 100%
  );
  background-size: 200% 100%;
  -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
  -webkit-mask-composite: xor;
  mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
  mask-composite: exclude;
  animation: border-flow 4s linear infinite;
  pointer-events: none;
}

/* 顶部中央的流光装饰条 */
.card-accent {
  position: absolute;
  top: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 55%;
  height: 3px;
  border-radius: 0 0 4px 4px;
  background: linear-gradient(90deg, #38bdf8, #2563eb, #7c3aed, #38bdf8);
  background-size: 200% 100%;
  animation: border-flow 3s linear infinite;
  pointer-events: none;
}

@keyframes border-flow {
  from {
    background-position: 0% 0;
  }
  to {
    background-position: 200% 0;
  }
}

/* ---------- 卡片头部 ---------- */
.card-head {
  margin-bottom: 24px;
}

.card-brand {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
}

.card-logo {
  width: 120px;
  display: block;
}

.card-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  border-radius: 999px;
  background: #eff6ff;
  border: 1px solid #dbeafe;
  color: #1d4ed8;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 1px;
}

.card-badge::before {
  content: '';
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: #2563eb;
}

.card-head h2 {
  margin: 0 0 6px;
  font-size: 24px;
  font-weight: 700;
  letter-spacing: 1px;
  color: #0f172a;
}

.card-head p {
  margin: 0;
  font-size: 13px;
  color: #64748b;
}

/* ---------- 表单 ---------- */
.login-form {
  display: flex;
  flex-direction: column;
}

.field {
  margin-bottom: 16px;
}

.field label {
  display: block;
  margin-bottom: 6px;
  font-size: 13px;
  font-weight: 600;
  color: #334155;
}

.input-wrap {
  position: relative;
  display: flex;
  align-items: center;
}

.field-icon {
  position: absolute;
  left: 12px;
  width: 16px;
  height: 16px;
  color: #94a3b8;
  pointer-events: none;
}

.input-wrap input {
  width: 100%;
  box-sizing: border-box;
  height: 44px;
  padding: 0 12px 0 36px;
  font-size: 14px;
  color: #0f172a;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  transition: border-color 0.18s, box-shadow 0.18s, background 0.18s;
}

.input-wrap input.has-toggle {
  padding-right: 38px;
}

.input-wrap input::placeholder {
  color: #a3b0c2;
}

.input-wrap input:hover {
  border-color: #cbd5e1;
}

.input-wrap input:focus {
  outline: none;
  background: #fff;
  border-color: #2563eb;
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.15);
}

/* 显示/隐藏密码按钮 */
.toggle-password {
  position: absolute;
  right: 6px;
  width: 30px;
  height: 30px;
  padding: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: #94a3b8;
  cursor: pointer;
  transition: color 0.15s, background 0.15s;
}

.toggle-password:hover {
  color: #475569;
  background: #f1f5f9;
}

.toggle-password svg {
  width: 16px;
  height: 16px;
}

/* ---------- 主按钮：登录 ---------- */
.btn-primary {
  position: relative;
  overflow: hidden;
  width: 100%;
  height: 46px;
  margin-top: 4px;
  border: none;
  border-radius: 10px;
  background: linear-gradient(135deg, #2b6fe4 0%, #1a4fc0 100%);
  color: #fff;
  font-size: 15px;
  font-weight: 600;
  letter-spacing: 2px;
  cursor: pointer;
  box-shadow: 0 10px 20px -8px rgba(37, 99, 235, 0.6);
  transition: transform 0.22s ease, box-shadow 0.22s ease, filter 0.22s ease;
}

/* 按钮上循环扫过的高光 */
.btn-primary::after {
  content: '';
  position: absolute;
  top: 0;
  left: -80%;
  width: 50%;
  height: 100%;
  background: linear-gradient(105deg, transparent, rgba(255, 255, 255, 0.5), transparent);
  transform: skewX(-20deg);
  animation: btn-shine 3.4s ease-in-out infinite;
  pointer-events: none;
}

@keyframes btn-shine {
  0%,
  15% {
    left: -80%;
  }
  55%,
  100% {
    left: 160%;
  }
}

.btn-primary:hover:not(:disabled) {
  transform: translateY(-4px);
  box-shadow: 0 18px 32px -10px rgba(37, 99, 235, 0.7);
  filter: brightness(1.06);
}

.btn-primary:active:not(:disabled) {
  transform: translateY(-1px);
}

.btn-primary:disabled {
  opacity: 0.65;
  cursor: not-allowed;
  box-shadow: none;
}

.btn-primary:focus-visible {
  outline: none;
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.35);
}

/* 分隔线 */
.form-divider {
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 18px 0 14px;
  font-size: 12px;
  color: #a3b0c2;
}

.form-divider::before,
.form-divider::after {
  content: '';
  flex: 1;
  height: 1px;
  background: #e8edf3;
}

/* ---------- 次按钮：注册用户 ---------- */
.btn-secondary {
  width: 100%;
  height: 44px;
  border: 1px solid #cbd9ea;
  border-radius: 10px;
  background: #fff;
  color: #1e4fa8;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  box-shadow: 0 2px 6px rgba(15, 23, 42, 0.04);
  transition: transform 0.22s ease, box-shadow 0.22s ease, background 0.15s, border-color 0.15s;
}

.btn-secondary:hover:not(:disabled) {
  transform: translateY(-4px);
  box-shadow: 0 14px 24px -12px rgba(15, 23, 42, 0.22);
  background: #f0f6ff;
  border-color: #9dbde8;
}

.btn-secondary:active:not(:disabled) {
  transform: translateY(-1px);
}

.btn-secondary:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn-secondary:focus-visible {
  outline: none;
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.2);
}

/* 提示信息 */
.tip {
  margin: 14px 0 0;
  padding: 9px 12px;
  border-radius: 8px;
  font-size: 13px;
  text-align: left;
  color: #b91c1c;
  background: #fef2f2;
  border: 1px solid #fecaca;
}

/* 成功提示：绿色 */
.tip.ok {
  color: #047857;
  background: #ecfdf5;
  border-color: #a7f3d0;
}

/* 卡片底部说明 */
.card-note {
  margin: 16px 0 0;
  font-size: 12px;
  line-height: 1.6;
  color: #94a3b8;
}

.card-note span {
  color: #2563eb;
}

/* ============================================================
   底部栏
   ============================================================ */
.page-footer {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 16px 0 20px;
  border-top: 1px solid rgba(255, 255, 255, 0.08);
  font-size: 12px;
  letter-spacing: 0.5px;
  color: rgba(255, 255, 255, 0.45);
  flex-shrink: 0;
}

/* ============================================================
   左侧文案入场：依次从下方淡入（150ms 间隔）
   ============================================================ */
.fade-up {
  animation: fade-up 0.6s ease-out backwards;
}

.d1 { animation-delay: 0.15s; }
.d2 { animation-delay: 0.3s; }
.d3 { animation-delay: 0.45s; }
.d4 { animation-delay: 0.6s; }

@keyframes fade-up {
  from {
    opacity: 0;
    transform: translateY(18px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* ============================================================
   响应式
   ============================================================ */
@media (max-width: 1024px) {
  .hero {
    gap: 40px;
  }
}

@media (max-width: 900px) {
  /* 小屏幕：隐藏左侧文案，只保留下方登录卡片 */
  .hero {
    grid-template-columns: 1fr;
    justify-items: center;
    gap: 0;
    padding: 16px 0 32px;
  }

  .hero-copy {
    display: none;
  }

  .login-wrap {
    justify-self: center;
  }
}

@media (max-width: 480px) {
  .login-page {
    padding: 0 16px;
  }

  .topbar {
    height: 64px;
  }

  .topbar-name {
    font-size: 15px;
  }

  .card-logo {
    width: 104px;
  }

  .login-card {
    padding: 28px 22px 24px;
  }

  .page-footer {
    flex-direction: column;
    text-align: center;
    gap: 6px;
    padding: 12px 0 16px;
  }
}

/* 系统开启"减少动态效果"时，关闭所有动画 */
@media (prefers-reduced-motion: reduce) {
  .bg-orb,
  .wave,
  .particle,
  .login-wrap,
  .login-wrap::before,
  .login-card::before,
  .card-accent,
  .btn-primary::after,
  .status-dot,
  .fade-up {
    animation: none;
  }

  .particle {
    display: none;
  }

  .btn-primary:hover:not(:disabled),
  .btn-secondary:hover:not(:disabled) {
    transform: none;
  }
}
</style>
