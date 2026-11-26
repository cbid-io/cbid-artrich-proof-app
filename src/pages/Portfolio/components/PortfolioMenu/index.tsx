import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { RightOutlined, RocketOutlined, WalletOutlined } from '@ant-design/icons'
import { SectionHeader } from '@/components/SectionHeader'
import type { PortfolioTab } from '@/api/symbol/portfolioListCache'
import { PORTFOLIO_TABS, PORTFOLIO_TAB_TITLE_KEY, portfolioSectionPath } from '@/pages/Portfolio/tabs'
import styles from '../../index.module.css'

const MENU_ICONS: Record<PortfolioTab, typeof WalletOutlined> = {
  holdings: WalletOutlined,
  launched: RocketOutlined,
}

/** 移动端资产首页：功能入口列表，点击进入子页 */
export function PortfolioMenu() {
  const { t } = useTranslation()
  const navigate = useNavigate()

  const items = useMemo(
    () =>
      PORTFOLIO_TABS.map((tab) => ({
        tab,
        title: t(PORTFOLIO_TAB_TITLE_KEY[tab]),
        path: portfolioSectionPath(tab),
        Icon: MENU_ICONS[tab],
      })),
    [t],
  )

  return (
    <div className={styles.page}>
      <SectionHeader title={t('menu.portfolio')} />
      <div className={styles.menuList}>
        {items.map((item) => (
          <button
            key={item.tab}
            type="button"
            className={styles.menuItem}
            onClick={() => navigate(item.path)}
          >
            <span className={styles.menuIcon}>
              <item.Icon aria-hidden />
            </span>
            <span className={styles.menuTitle}>{item.title}</span>
            <RightOutlined className={styles.menuArrow} aria-hidden />
          </button>
        ))}
      </div>
    </div>
  )
}
