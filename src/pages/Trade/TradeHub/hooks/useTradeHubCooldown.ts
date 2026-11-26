import { useEffect, useState } from 'react'

/** 秒数格式化为 mm:ss（超过 1 小时用 hh:mm:ss） */
function formatRemaining(totalSec: number): string {
  const s = Math.max(0, Math.floor(totalSec))
  const hh = Math.floor(s / 3600)
  const mm = Math.floor((s % 3600) / 60)
  const ss = s % 60
  const pad = (n: number) => String(n).padStart(2, '0')
  return hh > 0 ? `${pad(hh)}:${pad(mm)}:${pad(ss)}` : `${pad(mm)}:${pad(ss)}`
}

/**
 * 发射后的反狙击冷静期倒计时：结束时刻 = createdAt + antiSnipeSeconds。
 * 期内前端禁止买入并展示倒计时；数据缺失时按「不在冷静期」处理，避免误禁按钮。
 */
export function useTradeHubCooldown(
  createdAt?: bigint | null,
  antiSnipeSeconds?: bigint | null,
): { inCooldown: boolean; remainingSec: number; remainingText: string } {
  const [remainingSec, setRemainingSec] = useState(0)

  useEffect(() => {
    if (createdAt == null || antiSnipeSeconds == null || createdAt === 0n) {
      setRemainingSec(0)
      return
    }
    const endsAtMs = Number(createdAt + antiSnipeSeconds) * 1000
    const tick = () => {
      const left = Math.ceil((endsAtMs - Date.now()) / 1000)
      setRemainingSec(left > 0 ? left : 0)
      return left
    }
    if (tick() <= 0) return

    const timer = window.setInterval(() => {
      if (tick() <= 0) window.clearInterval(timer)
    }, 1000)
    return () => window.clearInterval(timer)
  }, [createdAt, antiSnipeSeconds])

  return {
    inCooldown: remainingSec > 0,
    remainingSec,
    remainingText: formatRemaining(remainingSec),
  }
}
