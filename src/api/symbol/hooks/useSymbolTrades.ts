import { useCallback, useRef, useState } from 'react'
import { symbolApi, type SymbolTradeItem } from '@/api/symbol'

const DEFAULT_PAGE_SIZE = 20

/**
 * 按 token 分页加载成交流水：首次重置，滚动触底追加。
 * 与 search/recommend 一致：返回条数小于 pageSize 视为没有更多。
 */
export function useSymbolTrades(pageSize = DEFAULT_PAGE_SIZE) {
  const [list, setList] = useState<SymbolTradeItem[]>([])
  const [loading, setLoading] = useState(false)
  const [loadingMore, setLoadingMore] = useState(false)
  const [hasMore, setHasMore] = useState(false)
  const [error, setError] = useState<Error | null>(null)

  const tokenRef = useRef('')
  const pageIndexRef = useRef(0)
  const hasMoreRef = useRef(false)
  const inflightRef = useRef(false)
  hasMoreRef.current = hasMore

  const fetchPage = useCallback(
    async (token: string, pageIndex: number, append: boolean, silent = false) => {
      if (inflightRef.current) return
      inflightRef.current = true

      if (append) {
        setLoadingMore(true)
      } else if (!silent) {
        // 静默刷新：保留旧列表、不切 loading，成功后原位替换，避免闪成空态
        setLoading(true)
        setList([])
        setHasMore(false)
      }
      setError(null)

      try {
        const result = await symbolApi.queryTrade({
          token,
          pageIndex,
          pageSize,
        })
        setHasMore(result.length >= pageSize)
        setList((prev) => (append ? [...prev, ...result] : result))
        pageIndexRef.current = pageIndex
        tokenRef.current = token
      } catch (err) {
        const normalized = err instanceof Error ? err : new Error(String(err))
        setError(normalized)
        if (!append && !silent) {
          setList([])
          setHasMore(false)
        }
        throw normalized
      } finally {
        inflightRef.current = false
        if (!silent) setLoading(false)
        setLoadingMore(false)
      }
    },
    [pageSize],
  )

  const reset = useCallback(
    async (token: string) => {
      if (!token) {
        setList([])
        setHasMore(false)
        setError(null)
        pageIndexRef.current = 0
        tokenRef.current = ''
        return
      }
      await fetchPage(token, 1, false)
    },
    [fetchPage],
  )

  // 静默刷新第 1 页：不清空、不 loading，成功后原位替换（交易成功后用）
  const refresh = useCallback(
    async (token: string) => {
      if (!token) return
      await fetchPage(token, 1, false, true)
    },
    [fetchPage],
  )

  const loadMore = useCallback(async () => {
    if (!tokenRef.current || !hasMoreRef.current || inflightRef.current) return
    await fetchPage(tokenRef.current, pageIndexRef.current + 1, true)
  }, [fetchPage])

  return { list, loading, loadingMore, hasMore, error, reset, refresh, loadMore }
}
