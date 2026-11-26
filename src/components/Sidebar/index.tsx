import { useLocation, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import {
  HomeOutlined,
  AppstoreOutlined,
  MobileOutlined,
  RocketOutlined,
  WalletOutlined,
  SwapOutlined,
  TrophyOutlined,
} from '@ant-design/icons'
import { MENU_ITEMS, ROUTE_PATHS } from '@/router/routes'
import { resetScrollToTop } from '@/router/scrollPositions'
import styles from './index.module.css'

/** icon key -> 图标组件 */
const ICONS: Record<string, React.ReactNode> = {
  home: <HomeOutlined />,
  library: <AppstoreOutlined />,
  miniProgram: <MobileOutlined />,
  launchpad: <RocketOutlined />,
  portfolio: <WalletOutlined />,
  trade: <SwapOutlined />,
  leaderboard: <TrophyOutlined />,
}

/** 左侧固定侧边栏：品牌 Logo + 主菜单 */
export function Sidebar() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const location = useLocation()

  const isActive = (path: string) =>
    path === ROUTE_PATHS.HOME
      ? location.pathname === path
      : location.pathname.startsWith(path)

  return (
    <aside className={styles.sidebar}>
      <div
        className={styles.brand}
        onClick={() => navigate(ROUTE_PATHS.HOME)}
      >
        <img className={styles.emblem} src="/images/logo.png" alt="art.rich" />
        <span className={styles.brandText}>
          <span className={styles.brandName}>art.rich</span>
          <span className={styles.brandSub}>Proof of Art Launch</span>
        </span>
      </div>

      <nav className={styles.nav}>
        {MENU_ITEMS.map((item) => (
          <button
            key={item.path}
            className={`${styles.navItem} ${isActive(item.path) ? styles.active : ''}`}
            onClick={() => {
              if (
                item.path === ROUTE_PATHS.TRADE ||
                item.path === ROUTE_PATHS.LIBRARY ||
                item.path === ROUTE_PATHS.LEADERBOARD
              ) {
                resetScrollToTop(item.path)
              }
              navigate(item.path)
            }}
          >
            <span className={styles.navIcon}>{ICONS[item.icon]}</span>
            <span className={styles.navLabel}>{t(item.labelKey)}</span>
            {item.badgeKey && (
              <span className={styles.hot}>{t(item.badgeKey)}</span>
            )}
          </button>
        ))}
      </nav>
    </aside>
  )
}
