import { useCallback, useRef, useState } from 'react'
import { mallApi, type MallMixSearchResult } from '@/api/mall'

const EMPTY: MallMixSearchResult = { symbols: [], goods: [] }

/** 全局混合搜索（代币 + 艺术品，不分页） */
export function useMixSearch() {
  const [data, setData] = useState<MallMixSearchResult>(EMPTY)
  const [loading, setLoading] = useState(false)
  const seqRef = useRef(0)

  const search = useCallback(async (keyword: string) => {
    const trimmed = keyword.trim()
    const seq = ++seqRef.current
    if (!trimmed) {
      setData(EMPTY)
      setLoading(false)
      return EMPTY
    }
    setLoading(true)
    try {
      const result = await mallApi.mixSearch({ keyword: trimmed })
      if (seq !== seqRef.current) return result
      const next = {
        symbols: result?.symbols ?? [],
        goods: result?.goods ?? [],
      }
      setData(next)
      return next
    } catch (err) {
      if (seq === seqRef.current) {
        setData(EMPTY)
      }
      throw err
    } finally {
      if (seq === seqRef.current) {
        setLoading(false)
      }
    }
  }, [])

  const reset = useCallback(() => {
    seqRef.current += 1
    setData(EMPTY)
    setLoading(false)
  }, [])

  return { data, loading, search, reset }
}
