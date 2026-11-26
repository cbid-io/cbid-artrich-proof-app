import { useCallback, useState } from 'react'
import { mallApi, type MallGoodsDetail } from '@/api/mall'

/** 按藏品编号获取商城藏品详情 */
export function useGoodsDetail() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<Error | null>(null)
  const [data, setData] = useState<MallGoodsDetail | null>(null)

  const run = useCallback(async (number: string): Promise<MallGoodsDetail> => {
    setLoading(true)
    setError(null)
    try {
      const result = await mallApi.queryGoodsDetail({ number })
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
