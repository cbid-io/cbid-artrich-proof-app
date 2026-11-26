import type { SymbolItem, SymbolSearchQueryParams } from '@/api/symbol'

export type TradeListFilters = Omit<SymbolSearchQueryParams, 'pageIndex' | 'pageSize'>

export type TradeViewModeCache = 'grid' | 'table'

/** 交易列表页会话缓存（模块级，跨路由卸载保留） */
export interface TradeListCache {
  list: SymbolItem[]
  pageIndex: number
  hasMore: boolean
  filters: TradeListFilters
  viewMode: TradeViewModeCache
  filterTab: 'hot' | 'curveNew' | 'launchedQuality'
  /** 从二级详情返回时为 true，一级页应跳过重新拉取 */
  preserveOnReturn: boolean
}

const CACHE_KEEP = 20

let cache: TradeListCache | null = null

export function getTradeListCache(): TradeListCache | null {
  return cache
}

export function setTradeListCache(next: TradeListCache): void {
  cache = next
}

/** 离开一级菜单时：只保留前 20 条，并标记需软刷新 */
export function trimTradeListCache(keep = CACHE_KEEP): void {
  if (!cache) return
  const trimmed = cache.list.slice(0, keep)
  const hasMore = cache.list.length > keep || cache.hasMore
  cache = {
    ...cache,
    list: trimmed,
    pageIndex: trimmed.length > 0 ? 1 : 0,
    hasMore,
    preserveOnReturn: false,
  }
}

/** 进入二级详情前：完整保留，并标记返回时不刷新 */
export function markTradeListPreserveOnReturn(): void {
  if (!cache) return
  cache = { ...cache, preserveOnReturn: true }
}

/** 消费 preserve 标记（读一次后清掉，避免下次误跳过刷新） */
export function consumeTradeListPreserveFlag(): boolean {
  if (!cache?.preserveOnReturn) return false
  cache = { ...cache, preserveOnReturn: false }
  return true
}
