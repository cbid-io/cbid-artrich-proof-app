import { useCallback, useEffect, useState } from 'react'
import { symbolApi, type SymbolKlineInterval, type SymbolKlineItem } from '@/api/symbol'

const POLL_MS = 8_000
const DEFAULT_LIMIT = 300

type Options = {
  token?: string | null
  interval: SymbolKlineInterval
  /**
   * 是否启用拉取与轮询。
   * false：不请求（外盘展示时关闭）；true：拉取并每 8s 轮询。
   */
  enabled?: boolean
}

/** 拉取内盘 K 线（仅有成交桶）；可选轮询 */
export function useSymbolKline({ token, interval, enabled = true }: Options) {
  const [data, setData] = useState<SymbolKlineItem[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const run = useCallback(async (opts?: { silent?: boolean }) => {
    if (!token) {
      setData([])
      return []
    }
    if (!opts?.silent) setLoading(true)
    setError(null)
    try {
      const list = await symbolApi.queryKline({
        token,
        interval,
        limit: DEFAULT_LIMIT,
      })
      setData(list ?? [])
      return list ?? []
    } catch (e) {
      setError(e instanceof Error ? e.message : 'kline failed')
      throw e
    } finally {
      if (!opts?.silent) setLoading(false)
    }
  }, [token, interval])

  useEffect(() => {
    let cancelled = false
    setData([])
    if (!token || !enabled) return

    run().catch(() => {
      if (!cancelled) setData([])
    })

    const timer = window.setInterval(() => {
      run({ silent: true }).catch(() => {})
    }, POLL_MS)

    return () => {
      cancelled = true
      window.clearInterval(timer)
    }
  }, [token, interval, enabled, run])

  return { data, loading, error, reload: run }
}
