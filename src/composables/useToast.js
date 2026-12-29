import { reactive } from 'vue'

const toasts = reactive([])
let seq = 0

export function useToast() {
  function dismiss(id) {
    const idx = toasts.findIndex((item) => item.id === id)
    if (idx > -1) toasts.splice(idx, 1)
  }

  /**
   * @param {string | { message: string, tone?: 'success'|'info'|'warning'|'error', duration?: number }} payload
   * @param {'success'|'info'|'warning'|'error'} [tone]
   */
  function push(payload, tone = 'info') {
    const config = typeof payload === 'string' ? { message: payload, tone } : payload
    const id = ++seq
    toasts.push({
      id,
      message: config.message,
      tone: config.tone || tone,
    })
    const duration = config.duration ?? 2800
    setTimeout(() => dismiss(id), duration)
    return id
  }

  return { toasts, push, dismiss }
}
