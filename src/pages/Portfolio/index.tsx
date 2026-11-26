import { useEffect, useMemo, useState } from 'react'
import { Navigate, useLocation, useNavigate, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { SectionHeader } from '@/components/SectionHeader'
import { useWallet } from '@/wallet/useWallet'
import { getPortfolioListCache, type PortfolioTab } from '@/api/symbol/portfolioListCache'
import { sameAddress } from '@/utils/format'
import { ROUTE_PATHS } from '@/router/routes'
import { useIsMobile } from '@/hooks/useIsMobile'
import { PortfolioMenu } from '@/pages/Portfolio/components/PortfolioMenu'
import { PortfolioPanels, PortfolioSectionPage } from '@/pages/Portfolio/components/PortfolioPanels'
import { parsePortfolioTab, PORTFOLIO_TABS, PORTFOLIO_TAB_TITLE_KEY } from '@/pages/Portfolio/tabs'
import styles from './index.module.css'

type PortfolioLocationState = {
  tab?: PortfolioTab
}

function resolveInitialTab(account: string | null | undefined): PortfolioTab {
  const cached = getPortfolioListCache()
  if (!sameAddress(cached?.account, account)) return 'holdings'
  return cached?.tab === 'launched' ? 'launched' : 'holdings'
}

function resolveDesktopTab(
  initialTab: PortfolioTab | null,
  stateTab: PortfolioTab | undefined,
  account: string | null | undefined,
): PortfolioTab {
  if (initialTab) return initialTab
  if (stateTab && PORTFOLIO_TABS.includes(stateTab)) return stateTab
  return resolveInitialTab(account)
}

type PortfolioDesktopProps = {
  initialTab: PortfolioTab | null
}

/** PC 端：Tab + 内容，路径保持 /portfolio */
function PortfolioDesktop({ initialTab }: PortfolioDesktopProps) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const location = useLocation()
  const { account } = useWallet()
  const stateTab = (location.state as PortfolioLocationState | null)?.tab
  const [tab, setTab] = useState<PortfolioTab>(() =>
    resolveDesktopTab(initialTab, stateTab, account),
  )

  const tabButtons = useMemo(
    () => [
      { key: 'holdings' as const, label: t('portfolio.myHoldings') },
      { key: 'launched' as const, label: t('portfolio.myLaunchedCoins') },
    ],
    [t],
  )

  useEffect(() => {
    if (!initialTab) return
    setTab(initialTab)
    // 去掉 /portfolio/:section 时把 tab 放进 state，避免路由重挂载后回落到「我的持仓」
    navigate(ROUTE_PATHS.PORTFOLIO, { replace: true, state: { tab: initialTab } })
  }, [initialTab, navigate])

  return (
    <div className={styles.page}>
      <SectionHeader title={t('menu.portfolio')} />

      <div className={styles.tabPanel}>
        <div className={styles.tabRow}>
          {tabButtons.map((item) => (
            <button
              key={item.key}
              type="button"
              className={`${styles.tab} ${tab === item.key ? styles.tabActive : ''}`}
              onClick={() => setTab(item.key)}
            >
              {item.label}
            </button>
          ))}
        </div>

        <PortfolioPanels tab={tab} />
      </div>
    </div>
  )
}

/** 我的资产：PC 为 Tab；移动端为功能列表，点击进入子页 */
export function Portfolio() {
  const { t } = useTranslation()
  const isMobile = useIsMobile()
  const { section } = useParams<{ section?: string }>()
  const tabFromUrl = parsePortfolioTab(section)
  const sectionTitle = useMemo(
    () => (tabFromUrl ? t(PORTFOLIO_TAB_TITLE_KEY[tabFromUrl]) : ''),
    [t, tabFromUrl],
  )

  if (section && !tabFromUrl) {
    return <Navigate to={ROUTE_PATHS.PORTFOLIO} replace />
  }

  if (isMobile) {
    if (!tabFromUrl) return <PortfolioMenu />
    return <PortfolioSectionPage tab={tabFromUrl} title={sectionTitle} />
  }

  return <PortfolioDesktop initialTab={tabFromUrl} />
}
