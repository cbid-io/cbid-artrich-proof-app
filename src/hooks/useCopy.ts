import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * 复制到剪贴板并维护「已复制」状态：成功后 copied 置真，resetDelay 后自动还原。
 * 只负责状态，不弹 toast、不涉及 i18n，便于在不同 UI 场景复用。
 */
export function useCopy(resetDelay = 1500) {
  const [copied, setCopied] = useState(false)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const clear = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current)
      timerRef.current = null
    }
  }

  // 卸载时清掉未触发的还原定时器，避免对已卸载组件 setState
  useEffect(() => clear, [])

  const copy = useCallback(
    async (text: string): Promise<boolean> => {
      if (!text) return false
      try {
        await navigator.clipboard.writeText(text)
        clear()
        setCopied(true)
        timerRef.current = setTimeout(() => setCopied(false), resetDelay)
        return true
      } catch {
        return false
      }
    },
    [resetDelay],
  )

  return { copied, copy }
}
