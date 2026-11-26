import { useEffect, useRef } from 'react'
import { useSearchSymbols } from '@/api/symbol/hooks/useSearchSymbols'
import {
  consumeTradeListPreserveFlag,
  getTradeListCache,
  markTradeListPreserveOnReturn,
  setTradeListCache,
  trimTradeListCache,
} from '@/api/symbol/tradeListCache'
import { ROUTE_PATHS, isTradeDetailPath } from '@/router/routes'
import type { TradeFilterTab, TradeViewMode } from '@/pages/Trade/TradeToolbar'
import { filtersForTab } from '@/pages/Trade/utils/filters'
import { findScrollParent } from '@/pages/Trade/utils/scroll'

/**
 * 交易列表的数据获取 + 滚动加载更多 + 跨路由缓存编排。
 * 组件只需绑定 sentinelRef 到列表末尾的占位元素。
 */
export function useTradeList(viewMode: TradeViewMode, filterTab: TradeFilterTab) {
  const { list, loading, loadingMore, hasMore, search, loadMore, getSnapshot } =
    useSearchSymbols()

  const sentinelRef = useRef<HTMLDivElement>(null)
  const loadMoreRef = useRef(loadMore)
  loadMoreRef.current = loadMore
  const viewModeRef = useRef(viewMode)
  viewModeRef.current = viewMode
  const filterTabRef = useRef(filterTab)
  filterTabRef.current = filterTab

  // 进入页：从详情返回则保留状态；从其它一级菜单进入则软刷新（先旧后新）
  useEffect(() => {
    const preserve = consumeTradeListPreserveFlag()
    if (preserve) return

    const base = getTradeListCache()?.filters ?? {}
    search(filtersForTab(filterTabRef.current, base), { retainList: true }).catch(() => {})
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search])

  // 离开页：详情保留全量；切到其它一级菜单只留前 20 条
  useEffect(() => {
    return () => {
      const snap = getSnapshot()
      setTradeListCache({
        list: snap.list,
        pageIndex: snap.pageIndex,
        hasMore: snap.hasMore,
        filters: snap.filters,
        viewMode: viewModeRef.current,
        filterTab: filterTabRef.current,
        preserveOnReturn: false,
      })

      const nextPath = window.location.pathname
      if (isTradeDetailPath(nextPath)) {
        markTradeListPreserveOnReturn()
      } else if (nextPath !== ROUTE_PATHS.TRADE) {
        trimTradeListCache(20)
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [getSnapshot])

  useEffect(() => {
    const sentinel = sentinelRef.current
    if (!sentinel || !hasMore) return

    const root = findScrollParent(sentinel)
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          loadMoreRef.current().catch(() => {})
        }
      },
      { root, rootMargin: '160px' },
    )
    observer.observe(sentinel)

    return () => observer.disconnect()
  }, [hasMore, list.length])

  const onFilterTabChange = (tab: TradeFilterTab) => {
    search(filtersForTab(tab)).catch(() => {})
  }

  return { list, loading, loadingMore, hasMore, sentinelRef, onFilterTabChange }
}
