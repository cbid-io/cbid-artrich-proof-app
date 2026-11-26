import { useCallback, useState } from 'react'
import { symbolApi, type SymbolDetail } from '@/api/symbol'

/** 按 token 地址获取 RWA Token 详情 */
export function useSymbolDetail() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<Error | null>(null)
  const [data, setData] = useState<SymbolDetail | null>(null)

  const run = useCallback(
    async (token: string, opts?: { silent?: boolean }): Promise<SymbolDetail> => {
      const silent = opts?.silent
      // 静默刷新：保留旧数据、不切 loading，避免上层 asset 变 null 触发整页 Spin
      if (!silent) {
        setLoading(true)
        setData(null)
      }
      setError(null)
      try {
        const result = await symbolApi.queryDetail({ token })
        setData(result)

        return result
      } catch (err) {
        const normalized = err instanceof Error ? err : new Error(String(err))
        setError(normalized)
        throw normalized
      } finally {
        if (!silent) setLoading(false)
      }
    },
    [],
  )

  return { run, loading, error, data }
}
