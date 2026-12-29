import { onMounted, onBeforeUnmount } from 'vue'

/**
 * 点击元素外部时触发回调，用于关闭下拉菜单 / 弹层
 * @param {import('vue').Ref<HTMLElement|null>} elRef
 * @param {(event: PointerEvent) => void} handler
 */
export function useClickOutside(elRef, handler) {
  const listener = (event) => {
    const el = elRef.value
    if (!el || el.contains(event.target)) return
    handler(event)
  }

  onMounted(() => document.addEventListener('pointerdown', listener))
  onBeforeUnmount(() => document.removeEventListener('pointerdown', listener))
}
