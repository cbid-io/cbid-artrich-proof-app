import { useEffect, useMemo } from 'react'
import { useSymbolDetail } from '@/api/symbol/hooks/useSymbolDetail'
import {
  mapSymbolDetailToAsset,
  type LaunchAsset,
} from '@/pages/Trade/TradeHub/utils/asset'

const TOKEN_ADDRESS_RE = /^0x[a-fA-F0-9]{40}$/

interface UseTradeHubDetailOptions {
  id: string | undefined
  onIdChange: () => void
  /** 刷新序号：交易成功后 +1，触发重拉详情 */
  refreshKey?: number
}

/** 拉取 Symbol 详情并映射为交易页展示资产 */
export function useTradeHubDetail({ id, onIdChange, refreshKey = 0 }: UseTradeHubDetailOptions) {
  const { run: fetchSymbolDetail, data: symbolDetail, loading: detailLoading } = useSymbolDetail()

  const isTokenRoute = TOKEN_ADDRESS_RE.test(id ?? '')

  useEffect(() => {
    if (!isTokenRoute || !id) return
    onIdChange()
    fetchSymbolDetail(id).catch(() => {})
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, isTokenRoute, fetchSymbolDetail])

  useEffect(() => {
    if (refreshKey === 0 || !isTokenRoute || !id) return
    fetchSymbolDetail(id, { silent: true }).catch(() => {})
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refreshKey])

  const asset = useMemo((): LaunchAsset | null => {
    if (!isTokenRoute || !symbolDetail) return null
    return mapSymbolDetailToAsset(symbolDetail)
  }, [isTokenRoute, symbolDetail])

  const token = asset?.tokenAddress ?? ''

  return { symbolDetail, isTokenRoute, asset, token, detailLoading }
}
