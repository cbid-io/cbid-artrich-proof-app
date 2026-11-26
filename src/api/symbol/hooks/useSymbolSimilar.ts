import { useCallback, useState } from 'react'
import { symbolApi, type SymbolItem } from '@/api/symbol'

/** 按 token 查询相似代币（不分页，最多 7 条） */
export function useSymbolSimilar() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<Error | null>(null)
  const [data, setData] = useState<SymbolItem[]>([])

  const run = useCallback(async (token: string): Promise<SymbolItem[]> => {
    if (!token) {
      setData([])
      setError(null)
      return []
    }

    setLoading(true)
    setError(null)
    try {
      const result = await symbolApi.querySimilar({ token })
      setData(result)
      return result
    } catch (err) {
      const normalized = err instanceof Error ? err : new Error(String(err))
      setError(normalized)
      setData([])
      throw normalized
    } finally {
      setLoading(false)
    }
  }, [])

  return { run, loading, error, data }
}
