import { useCallback, useEffect, useMemo, type UIEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { useSymbolTrades } from '@/api/symbol/hooks/useSymbolTrades'
import { useSymbolSimilar } from '@/api/symbol/hooks/useSymbolSimilar'
import { toSymbolTradeRow } from '@/utils/symbolTradeRow'
import { toSymbolSimilarRow } from '@/utils/symbolSimilarRow'
import { useTradeHubHolders } from '@/pages/Trade/TradeHub/hooks/useTradeHubHolders'

export type TradeHubPanelTab = 'activity' | 'holders'

/** 交易动态（成交流水） / 持币地址 面板数据，以及相似代币列表 */
export function useTradeHubActivity(
  token: string,
  panelTab: TradeHubPanelTab,
  refreshKey = 0,
) {
  const { t } = useTranslation()

  const {
    list: tradeList,
    loading: tradeLoading,
    loadingMore: tradeLoadingMore,
    hasMore: tradeHasMore,
    reset: resetTrades,
    refresh: refreshTrades,
    loadMore: loadMoreTrades,
  } = useSymbolTrades(20)

  const { run: fetchSimilar, data: similarList } = useSymbolSimilar()

  const { holderList, setHolderList, holderLoading, loadHolders } = useTradeHubHolders()

  useEffect(() => {
    if (!token) {
      fetchSimilar('').catch(() => {})
      return
    }
    fetchSimilar(token).catch(() => {})
  }, [token, fetchSimilar])

  // 切换「交易动态 / 持币地址」或 token 变化时重新加载对应数据
  useEffect(() => {
    if (!token) {
      resetTrades('').catch(() => {})
      setHolderList([])
      return
    }
    if (panelTab === 'activity') {
      resetTrades(token).catch(() => {})
    } else {
      loadHolders(token).catch(() => {})
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, panelTab, resetTrades, loadHolders])

  // 交易成功后静默刷新当前可见面板：不清空列表、不显示 loading
  useEffect(() => {
    if (refreshKey === 0 || !token) return
    if (panelTab === 'activity') {
      refreshTrades(token).catch(() => {})
    } else {
      loadHolders(token, { silent: true }).catch(() => {})
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refreshKey])

  const tradeRows = useMemo(
    () =>
      tradeList.map((item) =>
        toSymbolTradeRow(item, t('trade.buy'), t('trade.sell'), t('trade.detail.ago')),
      ),
    [tradeList, t],
  )

  const similarRows = useMemo(
    () => similarList.map((item) => toSymbolSimilarRow(item, t('trade.detail.ago'))),
    [similarList, t],
  )

  const onTradeScroll = useCallback(
    (e: UIEvent<HTMLDivElement>) => {
      const el = e.currentTarget
      if (el.scrollHeight - el.scrollTop - el.clientHeight > 48) return
      loadMoreTrades().catch(() => {})
    },
    [loadMoreTrades],
  )

  return {
    tradeRows,
    tradeLoading,
    tradeLoadingMore,
    tradeHasMore,
    onTradeScroll,
    similarRows,
    holderList,
    holderLoading,
  }
}
