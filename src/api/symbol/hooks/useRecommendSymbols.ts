import { useCallback, useState } from 'react'
import {
  symbolApi,
  type SymbolItem,
  type SymbolRecommendQueryParams,
} from '@/api/symbol'
import {
  getRecommendSymbolsCache,
  setRecommendSymbolsCache,
} from '@/api/symbol/recommendCache'

/**
 * 获取 RWA Token 推荐列表。
 * @param seedParams 传入时首屏从模块缓存恢复，避免路由切回时列表闪空
 */
export function useRecommendSymbols(seedParams?: SymbolRecommendQueryParams) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<Error | null>(null)
  const [data, setData] = useState<SymbolItem[] | null>(() =>
    seedParams ? getRecommendSymbolsCache(seedParams) : null,
  )

  const run = useCallback(async (params: SymbolRecommendQueryParams): Promise<SymbolItem[]> => {
    const cached = getRecommendSymbolsCache(params)
    if (cached?.length) {
      setData(cached)
    } else {
      setLoading(true)
    }

    setError(null)
    try {
      const result = await symbolApi.queryRecommend(params)
      setRecommendSymbolsCache(params, result)
      setData(result)

      return result
    } catch (err) {
      const normalized = err instanceof Error ? err : new Error(String(err))
      setError(normalized)
      throw normalized
    } finally {
      setLoading(false)
    }
  }, [])

  return { run, loading, error, data }
}
