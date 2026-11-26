import { ROUTE_PATHS } from '@/router/routes'
import type { PortfolioTab } from '@/api/symbol/portfolioListCache'

export const PORTFOLIO_TABS: PortfolioTab[] = ['holdings', 'launched']

const TAB_SET = new Set<string>(PORTFOLIO_TABS)

export function parsePortfolioTab(section?: string): PortfolioTab | null {
  if (!section || !TAB_SET.has(section)) return null
  return section as PortfolioTab
}

export function portfolioSectionPath(tab: PortfolioTab) {
  return `${ROUTE_PATHS.PORTFOLIO}/${tab}`
}

export const PORTFOLIO_TAB_TITLE_KEY: Record<PortfolioTab, string> = {
  holdings: 'portfolio.myHoldings',
  launched: 'portfolio.myLaunchedCoins',
}
