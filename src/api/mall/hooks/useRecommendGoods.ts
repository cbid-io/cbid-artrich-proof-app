import { useCallback, useState } from 'react'
import {
  mallApi,
  type MallRecommendQueryParams,
  type MallGoodsItem,
} from '@/api/mall'
import {
  getRecommendGoodsCache,
  setRecommendGoodsCache,
} from '@/api/mall/recommendCache'

/**
 * 获取商城推荐拍品。
 * @param seedParams 传入时首屏从模块缓存恢复，避免路由切回时列表闪空
 */
export function useRecommendGoods(seedParams?: MallRecommendQueryParams) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<Error | null>(null)
  const [data, setData] = useState<MallGoodsItem[] | null>(() =>
    seedParams ? getRecommendGoodsCache(seedParams) : null,
  )

  const run = useCallback(async (params: MallRecommendQueryParams): Promise<MallGoodsItem[]> => {
    const cached = getRecommendGoodsCache(params)
    if (cached?.length) {
      setData(cached)
    } else {
      setLoading(true)
    }

    setError(null)
    try {
      const result = await mallApi.queryRecommend(params)
      setRecommendGoodsCache(params, result)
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
