import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { LeftOutlined, SearchOutlined } from '@ant-design/icons'
import { Sidebar } from '@/components/Sidebar'
import { LanguageSwitch } from '@/components/LanguageSwitch'
import { ConnectWallet } from '@/components/ConnectWallet'
import { SearchModal } from '@/components/SearchModal'
import { BottomNav } from '@/components/BottomNav'
import { isDetailRoute, ROUTE_PATHS } from '@/router/routes'
import {
  bindPageScrollElement,
  getScrollTop,
  isTopLevelRoute,
  setScrollTop,
} from '@/router/scrollPositions'
import styles from './index.module.css'

function getInitialScrollTop(pathname: string) {
  if (isDetailRoute(pathname)) return 0

  return getScrollTop(pathname)
}

/** 全局布局：左侧固定侧边栏 + 顶栏 + 路由出口 */
export function Layout() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const pageScrollRef = useRef<HTMLDivElement>(null)
  const [searchOpen, setSearchOpen] = useState(false)
  const showBack = !isTopLevelRoute(pathname)
  const showMobileLogo = isTopLevelRoute(pathname)
  const isMac =
    typeof navigator !== 'undefined' && /Mac|iPhone|iPod|iPad/i.test(navigator.userAgent)

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setSearchOpen(true)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  useLayoutEffect(() => {
    const pageScroll = pageScrollRef.current
    bindPageScrollElement(pageScroll)
    if (!pageScroll) return

    const top = getInitialScrollTop(pathname)
    const applyScrollTop = () => {
      pageScroll.scrollTop = top
    }

    applyScrollTop()
    requestAnimationFrame(applyScrollTop)

    return () => {
      if (pageScrollRef.current === pageScroll) {
        bindPageScrollElement(null)
      }
    }
  }, [pathname])

  const handlePageScroll = () => {
    const pageScroll = pageScrollRef.current
    if (!pageScroll) return

    setScrollTop(pathname, pageScroll.scrollTop)
  }

  return (
    <div className={styles.layout}>
      <Sidebar />
      <div className={styles.content}>
        <header className={styles.topbar}>
          {(showMobileLogo || showBack) && (
            <div className={styles.topLeft}>
              {showMobileLogo && (
                <button
                  type="button"
                  className={styles.mobileLogo}
                  aria-label="art.rich"
                  onClick={() => navigate(ROUTE_PATHS.HOME)}
                >
                  <img src="/images/logo.png" alt="" />
                </button>
              )}
              {showBack && (
                <button
                  type="button"
                  className={styles.backBtn}
                  aria-label={t('topbar.back')}
                  onClick={() => navigate(-1)}
                >
                  <LeftOutlined />
                </button>
              )}
            </div>
          )}
          <div className={styles.topRight}>
            <button
              type="button"
              className={styles.search}
              aria-label={t('topbar.searchPlaceholder')}
              onClick={() => setSearchOpen(true)}
            >
              <SearchOutlined className={styles.searchIcon} />
              <span className={styles.searchPlaceholder}>{t('topbar.searchPlaceholder')}</span>
              <span className={styles.searchShortcut} aria-hidden>
                <kbd>{isMac ? '⌘' : 'Ctrl'}</kbd>
                <kbd>K</kbd>
              </span>
            </button>
            <div className={styles.lang}>
              <LanguageSwitch />
            </div>
            <div className={styles.wallet}>
              <ConnectWallet />
            </div>
          </div>
        </header>
        <main className={styles.main}>
          <div
            key={pathname}
            ref={pageScrollRef}
            className={styles.pageScroll}
            onScroll={handlePageScroll}
          >
            <Outlet />
          </div>
        </main>
      </div>
      <SearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
      <BottomNav />
    </div>
  )
}
