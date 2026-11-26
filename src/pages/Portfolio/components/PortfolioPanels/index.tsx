import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { WalletOutlined } from '@ant-design/icons'
import { SectionHeader } from '@/components/SectionHeader'
import { ConnectWallet } from '@/components/ConnectWallet'
import { useWallet } from '@/wallet/useWallet'
import { ROUTE_PATHS } from '@/router/routes'
import { usePortfolioList } from '@/pages/Portfolio/hooks/usePortfolioList'
import { usePortfolioClaim } from '@/pages/Portfolio/hooks/usePortfolioClaim'
import { HoldingsTable } from '@/pages/Portfolio/components/HoldingsTable'
import { LaunchedCoinsTable } from '@/pages/Portfolio/components/LaunchedCoinsTable'
import type { PortfolioTab } from '@/api/symbol/portfolioListCache'
import styles from '../../index.module.css'

type PortfolioPanelsProps = {
  tab: PortfolioTab
}

/** 资产各功能内容：持仓 / 发币须连接钱包 */
export function PortfolioPanels({ tab }: PortfolioPanelsProps) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { account } = useWallet()

  const { holdingRows, launchedRows, showHoldingsLoading, showLaunchedLoading } =
    usePortfolioList(account, tab)
  const { claimingToken, onClaim } = usePortfolioClaim()

  const goTrade = (token: string) => {
    navigate(`${ROUTE_PATHS.TRADE}/${token}`)
  }

  if (!account) {
    return (
      <div className={styles.connectInTab}>
        <WalletOutlined className={styles.connectIcon} />
        <p className={styles.connectText}>{t('portfolio.pleaseConnect')}</p>
        <ConnectWallet />
      </div>
    )
  }

  if (tab === 'launched') {
    return (
      <LaunchedCoinsTable
        rows={launchedRows}
        showLoading={showLaunchedLoading}
        onView={goTrade}
      />
    )
  }

  return (
    <HoldingsTable
      rows={holdingRows}
      showLoading={showHoldingsLoading}
      claimingToken={claimingToken}
      onClaim={onClaim}
      onTrade={goTrade}
    />
  )
}

type PortfolioSectionPageProps = {
  tab: PortfolioTab
  title: string
}

/** 移动端子页：顶栏返回 + 功能标题 + 内容 */
export function PortfolioSectionPage({ tab, title }: PortfolioSectionPageProps) {
  return (
    <div className={`${styles.page} ${styles.sectionPage}`}>
      <SectionHeader title={title} className={styles.sectionTitle} />
      <div className={styles.tabPanel}>
        <PortfolioPanels tab={tab} />
      </div>
    </div>
  )
}
