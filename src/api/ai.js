// ============================================================
// api/ai.js —— AI 相关接口
// 底层的 axios 实例和拦截器在 ./http.js 里。
// ============================================================

import http from './http.js'

/**
 * AI 对话
 * 接口：POST /ai/chat
 * @param {string} id      会话 ID（可选，为空时不放进请求体）
 * @param {string} message 对话内容
 * @returns {Promise<string>} AI 的回复内容（接口返回的 data.answer）
 */
export async function getChat(id, message) {
  // id 是可选参数：为空时不放进请求体
  const body = { message }
  if (id) {
    body.id = id
  }

  const response = await http.post('/ai/chat', body)

  // 后端返回：{ code, msg, data: { id, answer } }，AI 的回复在 data.answer 里
  return response.data.data.answer
}
