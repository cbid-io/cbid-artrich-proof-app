import { useCallback, useRef, useState } from 'react'
import {
  symbolApi,
  type SymbolHoldingsItem,
  type SymbolHoldingsQueryParams,
} from '@/api/symbol'
import { getPortfolioListCache } from '@/api/symbol/portfolioListCache'
import { sameAddress } from '@/utils/format'

/** 按钱包地址查询我的持仓（不分页）；支持从 portfolioListCache 恢复 */
export function useSymbolHoldings(account?: string | null) {
  const seed = getPortfolioListCache()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<Error | null>(null)
  const [data, setData] = useState<SymbolHoldingsItem[] | null>(() =>
    sameAddress(seed?.account, account) && seed?.holdings?.length
      ? seed.holdings
      : null,
  )

  const dataRef = useRef(data)
  dataRef.current = data

  const run = useCallback(async (params: SymbolHoldingsQueryParams): Promise<SymbolHoldingsItem[]> => {
    setLoading(true)
    setError(null)
    try {
      const result = await symbolApi.queryHoldings(params)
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
