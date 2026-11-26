import { useCallback, useRef, useState } from 'react'
import {
  symbolApi,
  type SymbolCreatorQueryParams,
  type SymbolItem,
} from '@/api/symbol'
import { getPortfolioListCache } from '@/api/symbol/portfolioListCache'
import { sameAddress } from '@/utils/format'

/** 按创建者地址查询其发币列表；支持从 portfolioListCache 恢复 */
export function useCreatorSymbols(account?: string | null) {
  const seed = getPortfolioListCache()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<Error | null>(null)
  const [data, setData] = useState<SymbolItem[] | null>(() =>
    sameAddress(seed?.account, account) && seed?.launched?.length
      ? seed.launched
      : null,
  )

  const dataRef = useRef(data)
  dataRef.current = data

  const run = useCallback(async (params: SymbolCreatorQueryParams): Promise<SymbolItem[]> => {
    setLoading(true)
    setError(null)
    try {
      const result = await symbolApi.queryByCreator(params)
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

  const getSnapshot = useCallback(() => dataRef.current ?? [], [])

  return { run, loading, error, data, getSnapshot }
}
