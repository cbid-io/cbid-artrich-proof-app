import { useCallback, useState } from 'react'
import { mallApi, type MallGoodsDetail, type MallGoodsNftDetailQueryParams } from '@/api/mall'

/** 按 NFT 合约地址 + tokenId 获取商城藏品详情 */
export function useGoodsDetailByNft() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<Error | null>(null)
  const [data, setData] = useState<MallGoodsDetail | null>(null)

  const run = useCallback(async (params: MallGoodsNftDetailQueryParams): Promise<MallGoodsDetail> => {
    setLoading(true)
    setError(null)
    try {
      const result = await mallApi.queryGoodsDetailByNft(params)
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
