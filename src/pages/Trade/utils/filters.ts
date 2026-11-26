import type { TradeListFilters } from '@/api/symbol/tradeListCache'
import { SYMBOL_MARKET_CURVE, SYMBOL_MARKET_LAUNCHED } from '@/utils/symbolTableRow'
import type { TradeFilterTab } from '@/pages/Trade/TradeToolbar'

/** 热门代币不传 marketType；内盘打新传 curve；外盘优质传 launched */
export function filtersForTab(
  tab: TradeFilterTab,
  base: TradeListFilters = {},
): TradeListFilters {
  const { marketType: _ignored, ...rest } = base
  if (tab === 'curveNew') {
    return { ...rest, marketType: SYMBOL_MARKET_CURVE }
  }
  if (tab === 'launchedQuality') {
    return { ...rest, marketType: SYMBOL_MARKET_LAUNCHED }
  }
  return rest
}
