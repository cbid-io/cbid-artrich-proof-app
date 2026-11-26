import { useCallback, useRef, useState } from 'react'
import { symbolApi, type SymbolItem } from '@/api/symbol'
import { getLeaderboardListCache } from '@/api/symbol/leaderboardListCache'

export type RankSymbolsOptions = {
  /** 保留当前列表直至新数据返回，再整体替换，避免闪空 */
  retainList?: boolean
}

/** 获取 RWA Token 排行榜（最多 20 条）；支持从 leaderboardListCache 恢复 */
export function useRankSymbols() {
  const seed = getLeaderboardListCache()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<Error | null>(null)
  const [data, setData] = useState<SymbolItem[] | null>(() =>
    seed?.list?.length ? seed.list : null,
  )

  const dataRef = useRef(data)
  dataRef.current = data

  const run = useCallback(async (options?: RankSymbolsOptions): Promise<SymbolItem[]> => {
    setLoading(true)
    setError(null)
    try {
      const result = await symbolApi.queryRank({})
      setData(result)

      return result
    } catch (err) {
      const normalized = err instanceof Error ? err : new Error(String(err))
      setError(normalized)
      if (!options?.retainList) {
        setData(null)
      }
      throw normalized
    } finally {
      setLoading(false)
    }
  }, [])

  const getSnapshot = useCallback(
    () => ({
      list: dataRef.current ?? [],
    }),
    [],
  )

  return { run, loading, error, data, getSnapshot }
}
