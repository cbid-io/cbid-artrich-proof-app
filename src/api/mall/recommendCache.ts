import type { MallGoodsItem, MallRecommendQueryParams } from '@/api/mall'

const cache = new Map<string, MallGoodsItem[]>()

function cacheKey(params: MallRecommendQueryParams): string {
  return JSON.stringify(params)
}

export function getRecommendGoodsCache(
  params: MallRecommendQueryParams,
): MallGoodsItem[] | null {
  return cache.get(cacheKey(params)) ?? null
}

export function setRecommendGoodsCache(
  params: MallRecommendQueryParams,
  data: MallGoodsItem[],
): void {
  cache.set(cacheKey(params), data)
}
