import { useEffect, useState } from 'react'
import { useMaxInitialBuyBnb } from '@/contracts/RwaTradingHub/hooks/useMaxInitialBuyBnb'
import { formatTokenAmount } from '@/utils/format'

interface AllocInput {
  allocValid: boolean
  taxRate: number
  marketing: number
  burn: number
  dividend: number
}

/** 按当前税率与分配比例，只读计算创建者首次买入允许投入的最大 BNB */
export function useMaxInitialBuy({ allocValid, taxRate, marketing, burn, dividend }: AllocInput) {
  const { run: fetchMaxInitialBuyBnb } = useMaxInitialBuyBnb()
  const [maxInitialBuy, setMaxInitialBuy] = useState<number | null>(null)

  useEffect(() => {
    if (!allocValid) return
    let cancelled = false
    const marketingBps = taxRate * marketing
    const burnBps = taxRate * burn
    const dividendBps = taxRate * dividend

    fetchMaxInitialBuyBnb(marketingBps, burnBps, dividendBps)
      .then((maxWei) => {
        if (cancelled || maxWei == null) return
        setMaxInitialBuy(Number(formatTokenAmount(maxWei, 18, 6)))
      })
      .catch(() => {
        /* 读取失败时不阻塞表单，保留已有 max 值 */
      })

    return () => {
      cancelled = true
    }
  }, [allocValid, taxRate, marketing, burn, dividend, fetchMaxInitialBuyBnb])

  return maxInitialBuy
}
