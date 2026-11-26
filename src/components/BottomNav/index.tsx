import { useEffect, useRef, useState } from 'react'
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
  PlusOutlined,
} from '@ant-design/icons'
import { ROUTE_PATHS } from '@/router/routes'
import { resetScrollToTop } from '@/router/scrollPositions'
import styles from './index.module.css'

const MAIN_ITEMS = [
  { path: ROUTE_PATHS.HOME, labelKey: 'menu.home', icon: <HomeOutlined /> },
  { path: ROUTE_PATHS.TRADE, labelKey: 'menu.trade', icon: <SwapOutlined /> },
  { path: ROUTE_PATHS.LIBRARY, labelKey: 'menu.library', icon: <AppstoreOutlined /> },
  {
    path: ROUTE_PATHS.PORTFOLIO,
    labelKey: 'menu.portfolioShort',
    icon: <WalletOutlined />,
  },
] as const

const MORE_ITEMS = [
  { path: ROUTE_PATHS.MINI_PROGRAM, labelKey: 'menu.miniProgram', icon: <MobileOutlined /> },
  { path: ROUTE_PATHS.LAUNCHPAD, labelKey: 'menu.launchpad', icon: <RocketOutlined /> },
  { path: ROUTE_PATHS.LEADERBOARD, labelKey: 'menu.leaderboard', icon: <TrophyOutlined /> },
] as const

function isActive(path: string, pathname: string) {
  return path === ROUTE_PATHS.HOME
    ? pathname === path
    : pathname.startsWith(path)
}

/** 移动端底部导航 */
export function BottomNav() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)
  const moreRef = useRef<HTMLDivElement>(null)

  const moreActive = MORE_ITEMS.some((item) => isActive(item.path, pathname))

  useEffect(() => {
    setMenuOpen(false)
  }, [pathname])

  useEffect(() => {
    if (!menuOpen) return
    const onPointerDown = (e: MouseEvent | TouchEvent) => {
      if (!moreRef.current?.contains(e.target as Node)) {
        setMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', onPointerDown)
    document.addEventListener('touchstart', onPointerDown)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      document.removeEventListener('touchstart', onPointerDown)
    }
  }, [menuOpen])

  const go = (path: string) => {
    setMenuOpen(false)
    if (
      path === ROUTE_PATHS.TRADE ||
      path === ROUTE_PATHS.LIBRARY ||
      path === ROUTE_PATHS.LEADERBOARD
    ) {
      resetScrollToTop(path)
    }
    navigate(path)
  }

  return (
    <nav className={styles.bar} aria-label={t('bottomNav.label')}>
      {MAIN_ITEMS.slice(0, 2).map((item) => (
        <button
          key={item.path}
          type="button"
          className={`${styles.item} ${isActive(item.path, pathname) ? styles.active : ''}`}
          onClick={() => go(item.path)}
        >
          <span className={styles.icon}>{item.icon}</span>
          <span className={styles.label}>{t(item.labelKey)}</span>
        </button>
      ))}

      <div className={styles.moreWrap} ref={moreRef}>
        {menuOpen && (
          <div className={styles.dropdown} role="menu">
            {MORE_ITEMS.map((item) => (
              <button
                key={item.path}
                type="button"
                role="menuitem"
                className={`${styles.dropdownItem} ${
                  isActive(item.path, pathname) ? styles.dropdownActive : ''
                }`}
                onClick={() => go(item.path)}
              >
                <span className={styles.dropdownIcon}>{item.icon}</span>
                <span>{t(item.labelKey)}</span>
              </button>
            ))}
          </div>
        )}
        <button
          type="button"
          className={`${styles.plusBtn} ${menuOpen || moreActive ? styles.plusActive : ''}`}
          aria-label={t('bottomNav.more')}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((v) => !v)}
        >
          <PlusOutlined className={menuOpen ? styles.plusRotated : undefined} />
        </button>
      </div>

      {MAIN_ITEMS.slice(2).map((item) => (
        <button
          key={item.path}
          type="button"
          className={`${styles.item} ${isActive(item.path, pathname) ? styles.active : ''}`}
          onClick={() => go(item.path)}
        >
          <span className={styles.icon}>{item.icon}</span>
          <span className={styles.label}>{t(item.labelKey)}</span>
        </button>
      ))}
    </nav>
  )
}
