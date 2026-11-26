import { useEffect, useMemo } from 'react'
import { useSymbolHoldings } from '@/api/symbol/hooks/useSymbolHoldings'
import { useCreatorSymbols } from '@/api/symbol/hooks/useCreatorSymbols'
import {
  consumePortfolioListPreserveFlag,
  getPortfolioListCache,
  markPortfolioListPreserveOnReturn,
  setPortfolioListCache,
  trimPortfolioListCache,
  type PortfolioTab,
} from '@/api/symbol/portfolioListCache'
import { ROUTE_PATHS, isTradeDetailPath } from '@/router/routes'
import { sameAddress } from '@/utils/format'
import { toSymbolHoldingRow } from '@/utils/symbolHoldingRow'
import { toSymbolLaunchedRow } from '@/utils/symbolLaunchedRow'

const LAUNCHED_PAGE_SIZE = 50

/**
 * 「我的持仓 / 我发的币」按当前 Tab 拉取对应列表，并处理跨路由缓存的保留/清理。
 * 组件只需渲染 Tab 与两张列表，不感知具体的 API/缓存细节。
 */
export function usePortfolioList(account: string | null | undefined, tab: PortfolioTab) {
  const {
    run: fetchHoldings,
    data: holdingsList,
    loading: holdingsLoading,
    getSnapshot: getHoldingsSnapshot,
  } = useSymbolHoldings(account)
  const {
    run: fetchLaunched,
    data: launchedList,
    loading: launchedLoading,
    getSnapshot: getLaunchedSnapshot,
  } = useCreatorSymbols(account)

  useEffect(() => {
    if (!account) return

    const cached = getPortfolioListCache()
    const preserve =
      consumePortfolioListPreserveFlag() && sameAddress(cached?.account, account)
    if (preserve) return

    if (tab === 'holdings') {
      fetchHoldings({ trader: account }).catch(() => {})
      return
    }

    if (tab === 'launched') {
      fetchLaunched({
        creator: account,
        pageIndex: 1,
        pageSize: LAUNCHED_PAGE_SIZE,
      }).catch(() => {})
    }
  }, [account, tab, fetchHoldings, fetchLaunched])

  useEffect(() => {
    if (!account) return

    return () => {
      setPortfolioListCache({
        account,
        tab,
        holdings: getHoldingsSnapshot(),
        launched: getLaunchedSnapshot(),
        preserveOnReturn: false,
      })

      const nextPath = window.location.pathname
      if (isTradeDetailPath(nextPath)) {
        markPortfolioListPreserveOnReturn()
      } else if (!nextPath.startsWith(ROUTE_PATHS.PORTFOLIO)) {
        trimPortfolioListCache()
      }
    }
  }, [account, tab, getHoldingsSnapshot, getLaunchedSnapshot])

  const holdingRows = useMemo(
    () => (holdingsList ?? []).map(toSymbolHoldingRow),
    [holdingsList],
  )
  const launchedRows = useMemo(
    () => (launchedList ?? []).map(toSymbolLaunchedRow),
    [launchedList],
  )

  return {
    holdingRows,
    launchedRows,
    showHoldingsLoading: holdingsLoading && holdingRows.length === 0,
    showLaunchedLoading: launchedLoading && launchedRows.length === 0,
  }
}
