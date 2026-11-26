import type { SymbolItem, SymbolRecommendQueryParams } from '@/api/symbol'

const cache = new Map<string, SymbolItem[]>()

function cacheKey(params: SymbolRecommendQueryParams): string {
  return JSON.stringify(params)
}

export function getRecommendSymbolsCache(
  params: SymbolRecommendQueryParams,
): SymbolItem[] | null {
  return cache.get(cacheKey(params)) ?? null
}

export function setRecommendSymbolsCache(
  params: SymbolRecommendQueryParams,
  data: SymbolItem[],
): void {
  cache.set(cacheKey(params), data)
}
