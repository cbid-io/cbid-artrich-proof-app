import { useCallback, useRef, useState } from 'react'
import { symbolApi, type SymbolItem } from '@/api/symbol'
import { getTradeListCache, type TradeListFilters } from '@/api/symbol/tradeListCache'

const DEFAULT_PAGE_SIZE = 20

export type SearchSymbolsFilters = TradeListFilters

export type SearchSymbolsOptions = {
  /** 保留当前列表直至新数据返回，再整体替换，避免闪空 */
  retainList?: boolean
}

/**
 * Symbol search 分页加载：首次 / 条件变更重置，滚动触底追加。
 * 返回条数小于 pageSize 视为没有更多。
 * 支持从 tradeListCache 恢复列表，避免路由往返闪烁。
 */
export function useSearchSymbols(pageSize = DEFAULT_PAGE_SIZE) {
  const seed = getTradeListCache()
  const [list, setList] = useState<SymbolItem[]>(() => seed?.list ?? [])
  const [loading, setLoading] = useState(false)
  const [loadingMore, setLoadingMore] = useState(false)
  const [hasMore, setHasMore] = useState(() => seed?.hasMore ?? true)
  const [error, setError] = useState<Error | null>(null)

  const pageIndexRef = useRef(seed?.pageIndex ?? 0)
  const filtersRef = useRef<SearchSymbolsFilters>(seed?.filters ?? {})
  const inflightRef = useRef(false)
  const listRef = useRef(list)
  listRef.current = list
  const hasMoreRef = useRef(hasMore)
  hasMoreRef.current = hasMore

  const fetchPage = useCallback(
    async (
      pageIndex: number,
      filters: SearchSymbolsFilters,
      append: boolean,
      options?: SearchSymbolsOptions,
    ) => {
      if (inflightRef.current) return
      inflightRef.current = true

      if (append) {
        setLoadingMore(true)
      } else {
        setLoading(true)
      }
      setError(null)

      try {
        const keyword = filters.keyword?.trim()
        const result = await symbolApi.search({
          ...filters,
          keyword: keyword ? keyword.slice(0, 25) : undefined,
          pageIndex,
          pageSize,
        })

        setHasMore(result.length >= pageSize)
        setList((prev) => (append ? [...prev, ...result] : result))
        pageIndexRef.current = pageIndex
        filtersRef.current = filters
      } catch (err) {
        const normalized = err instanceof Error ? err : new Error(String(err))
        setError(normalized)
        if (!append && !options?.retainList) {
          setList([])
          setHasMore(false)
        }
        throw normalized
      } finally {
        inflightRef.current = false
        setLoading(false)
        setLoadingMore(false)
      }
    },
    [pageSize],
  )

  /** 重置并从第 1 页查询；retainList 时先展示旧列表再替换 */
  const search = useCallback(
    async (filters: SearchSymbolsFilters = {}, options?: SearchSymbolsOptions) => {
      pageIndexRef.current = 0
      setHasMore(true)
      await fetchPage(1, filters, false, options)
    },
    [fetchPage],
  )

  /** 加载下一页并追加 */
  const loadMore = useCallback(async () => {
    if (!hasMore || inflightRef.current) return
    await fetchPage(pageIndexRef.current + 1, filtersRef.current, true)
  }, [fetchPage, hasMore])

  const getSnapshot = useCallback(
    () => ({
      list: listRef.current,
      pageIndex: pageIndexRef.current,
      hasMore: hasMoreRef.current,
      filters: filtersRef.current,
    }),
    [],
  )

  return {
    list,
    loading,
    loadingMore,
    hasMore,
    error,
    pageSize,
    search,
    loadMore,
    getSnapshot,
  }
}
