import { useEffect, useState } from 'react'
import { useCurveState } from '@/contracts/RwaTradingHub/hooks/useCurveState'
import { useCurveSpotPrice } from '@/contracts/RwaTradingHub/hooks/useCurveSpotPrice'
import { useTradingFees } from '@/contracts/RwaTradingHub/hooks/useTradingFees'
import { useV2Router } from '@/contracts/RwaTradingHub/hooks/useV2Router'
import { useWbnb } from '@/contracts/RwaTradingHub/hooks/useWbnb'
import { useGetAmountsOut } from '@/contracts/PancakeRouter/hooks/useGetAmountsOut'
import { useAntiSnipeSeconds } from '@/contracts/RwaTradingHub/hooks/useAntiSnipeSeconds'
import type { CurveState } from '@/contracts/RwaTradingHub'

/**
 * 曲线状态只读编排：链上曲线状态、税费、DEX 配置（v2Router/WBNB）、现价。
 * 内盘走曲线现价，已毕业走 DEX 报价。
 */
export function useTradeHubCurve(token: string, refreshKey = 0) {
  const { run: fetchFees } = useTradingFees()
  const { run: fetchCurveState } = useCurveState()
  const { run: fetchV2Router } = useV2Router()
  const { run: fetchWbnb } = useWbnb()
  const { run: fetchSpotPrice } = useCurveSpotPrice()
  const { run: getAmountsOut } = useGetAmountsOut()
  const { run: fetchAntiSnipeSeconds } = useAntiSnipeSeconds()

  const [feeBps, setFeeBps] = useState<{ taxBps: bigint; bps: bigint } | null>(null)
  const [curveState, setCurveState] = useState<CurveState | null>(null)
  const [dex, setDex] = useState<{ router: string; wbnb: string } | null>(null)
  const [spotPrice, setSpotPrice] = useState<bigint | null>(null)
  const [antiSnipeSeconds, setAntiSnipeSeconds] = useState<bigint | null>(null)

  // 读取反狙击持续秒数（hub 全局参数），用于买入冷静期倒计时
  useEffect(() => {
    let cancelled = false
    fetchAntiSnipeSeconds()
      .then((s) => {
        if (!cancelled) setAntiSnipeSeconds(s)
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [fetchAntiSnipeSeconds])

  // 读取交易税费（只读），用于 Max 买入上限换算
  useEffect(() => {
    let cancelled = false
    fetchFees()
      .then((f) => {
        if (cancelled) return
        setFeeBps({ taxBps: f.platformTaxBps + f.secondaryTaxBps, bps: f.bps })
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [fetchFees])

  // 读取当前代币的曲线状态（内盘/外盘判定、剩余可售量），用于进度展示与 Max 上限
  useEffect(() => {
    if (!token) return
    let cancelled = false
    fetchCurveState(token)
      .then((s) => {
        if (!cancelled) setCurveState(s)
      })
      .catch(() => {
        if (!cancelled) setCurveState(null)
      })
    return () => {
      cancelled = true
    }
  }, [token, fetchCurveState, refreshKey])

  // 拉取一次 DEX 配置（v2Router / WBNB，hub 全局参数），外盘报价用
  useEffect(() => {
    let cancelled = false
    Promise.all([fetchV2Router(), fetchWbnb()])
      .then(([router, wbnb]) => {
        if (!cancelled) setDex({ router, wbnb })
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [fetchV2Router, fetchWbnb])

  // 从合约读取 1 token 的 BNB 单价（1e18 精度）：内盘走曲线现价，已毕业走 DEX 报价
  useEffect(() => {
    if (!token) {
      setSpotPrice(null)
      return
    }
    let cancelled = false
    setSpotPrice(null)
    const fetchPrice = async (): Promise<bigint | null> => {
      if (curveState?.launched) {
        if (!dex) return null
        return getAmountsOut(dex.router, 10n ** 18n, [token, dex.wbnb])
      }
      return fetchSpotPrice(token)
    }
    fetchPrice()
      .then((p) => {
        if (!cancelled && p != null) setSpotPrice(p)
      })
      .catch(() => {
        /* 代币不在曲线上或 RPC 失败时价格显示 -- */
      })
    return () => {
      cancelled = true
    }
  }, [token, curveState, dex, fetchSpotPrice, getAmountsOut, refreshKey])

  return { curveState, feeBps, dex, spotPrice, antiSnipeSeconds }
}
