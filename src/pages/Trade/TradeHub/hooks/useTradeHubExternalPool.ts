import { useEffect, useState } from 'react'
import { useRouterFactory } from '@/contracts/PancakeRouter/hooks/useRouterFactory'
import { useGetPair } from '@/contracts/PancakeFactory/hooks/useGetPair'

const ZERO_ADDRESS = '0x0000000000000000000000000000000000000000'

/**
 * PancakeSwap 交易对地址解析：
 * 链上 router.factory() -> factory.getPair(token, WBNB) 算出 V2 交易对地址，
 * 供 DexScreener / GeckoTerminal 行情图 iframe 使用。
 * 未毕业或已有 API pair 时可关闭（enabled=false），避免多余 RPC。
 */
export function useTradeHubExternalPool(
  token: string,
  dex: { router: string; wbnb: string } | null,
  enabled = true,
): { poolAddress: string | null; resolving: boolean } {
  const { run: fetchFactory } = useRouterFactory()
  const { run: fetchPair } = useGetPair()
  const [poolAddress, setPoolAddress] = useState<string | null>(null)
  const [resolving, setResolving] = useState(false)

  useEffect(() => {
    setPoolAddress(null)
    if (!enabled || !token || !dex) {
      setResolving(false)
      return
    }

    let cancelled = false
    ;(async () => {
      try {
        setResolving(true)
        const factory = await fetchFactory(dex.router)
        const pair = await fetchPair(factory, token, dex.wbnb)
        if (!cancelled && pair && pair !== ZERO_ADDRESS) setPoolAddress(pair)
      } catch {
        /* 交易对不存在或 RPC 失败：保持 null */
      } finally {
        if (!cancelled) setResolving(false)
      }
    })()

    return () => {
      cancelled = true
    }
  }, [token, dex, enabled, fetchFactory, fetchPair])

  return { poolAddress, resolving }
}
