import { useEffect, useState } from 'react'
import { useQuoteBuy } from '@/contracts/RwaTradingHub/hooks/useQuoteBuy'
import { useQuoteSell } from '@/contracts/RwaTradingHub/hooks/useQuoteSell'
import { useGetAmountsOut } from '@/contracts/PancakeRouter/hooks/useGetAmountsOut'
import { parseTokenAmount } from '@/utils/format'
import type { TradeSide } from '@/pages/Trade/types'
import type { CurveState } from '@/contracts/RwaTradingHub'

interface DexConfig {
  router: string
  wbnb: string
}

/** 输入变化时预估产出：内盘走 Bonding Curve 报价，外盘（已毕业）走 PancakeSwap 报价 */
export function useTradeHubQuote(
  amount: string,
  side: TradeSide,
  token: string,
  curveState: CurveState | null,
  dex: DexConfig | null,
  /** 已建池的 Flap 代币。有值时报价走交易对，不再走旧曲线 */
  forceDexToken: string | null = null,
) {
  const { run: quoteBuy } = useQuoteBuy()
  const { run: quoteSell } = useQuoteSell()
  const { run: getAmountsOut } = useGetAmountsOut()

  const [est, setEst] = useState<bigint | null>(null)
  const [estLoading, setEstLoading] = useState(false)

  useEffect(() => {
    const n = Number(amount)
    if (!n || n <= 0 || !token) {
      setEst(null)
      return
    }
    let cancelled = false
    setEstLoading(true)
    const timer = setTimeout(async () => {
      try {
        const amt = parseTokenAmount(amount, 18)
        const quoteToken = forceDexToken || token
        const out =
          forceDexToken && !dex
            ? null
            : (forceDexToken || curveState?.launched) && dex
              ? await getAmountsOut(
                  dex.router,
                  amt,
                  side === 'buy' ? [dex.wbnb, quoteToken] : [quoteToken, dex.wbnb],
                )
              : side === 'buy'
                ? await quoteBuy(token, amt)
                : await quoteSell(token, amt)
        if (!cancelled) setEst(out)
      } catch {
        if (!cancelled) setEst(null)
      } finally {
        if (!cancelled) setEstLoading(false)
      }
    }, 350)
    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [amount, side, token, curveState, dex, forceDexToken, quoteBuy, quoteSell, getAmountsOut])

  return { est, estLoading, quoteBuy, quoteSell }
}
