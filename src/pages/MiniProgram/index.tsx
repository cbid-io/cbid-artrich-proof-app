import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { FileTextOutlined, FireOutlined } from '@ant-design/icons'
import { ROUTE_PATHS } from '@/router/routes'
import type { LaunchpadLocationState } from '@/pages/Launchpad/types'
import { MINI_PROGRAMS } from './mock'
import styles from './index.module.css'

type FilterId = 'hot' | 'all'

/** 小程序：本地列表，当前一条 */
export function MiniProgram() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [filter, setFilter] = useState<FilterId>('hot')

  const view = useMemo(() => {
    const items = MINI_PROGRAMS.filter((item) => filter === 'all' || item.hot)
    return {
      countText: t('miniProgram.count', { count: items.length }),
      tabs: [
        { id: 'hot' as const, label: t('miniProgram.hot'), active: filter === 'hot', showFlame: true },
        { id: 'all' as const, label: t('miniProgram.all'), active: filter === 'all', showFlame: false },
      ],
      items,
    }
  }, [filter, t])

  return (
    <div className={styles.page}>
      <header className={styles.hero}>
        <div className={styles.copy}>
          <h1 className={styles.title}>
            {t('menu.miniProgram')}
            <span className={styles.cursor} aria-hidden />
          </h1>
          <p className={styles.subtitle}>{t('miniProgram.subtitle')}</p>
        </div>
        <div className={styles.actions}>
          <button type="button" className={styles.submit}>
            {t('miniProgram.submit')}
          </button>
          <button type="button" className={styles.docs}>
            <FileTextOutlined />
            <span>{t('miniProgram.docs')}</span>
          </button>
          <p className={styles.contactLine}>
            <span>{t('miniProgram.building')}</span>
            <button type="button" className={styles.contact}>
              {t('miniProgram.contact')}
            </button>
          </p>
        </div>
      </header>

      <div className={styles.toolbar}>
        <div className={styles.filters}>
          {view.tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={tab.active ? `${styles.filter} ${styles.filterActive}` : styles.filter}
              onClick={() => setFilter(tab.id)}
            >
              {tab.showFlame ? <FireOutlined /> : null}
              <span>{tab.label}</span>
            </button>
          ))}
        </div>
        <span className={styles.count}>{view.countText}</span>
      </div>

      <div className={styles.list}>
        {view.items.map((item) => (
          <button
            key={item.id}
            type="button"
            className={styles.card}
            onClick={() => {
              const state: LaunchpadLocationState = {
                launchForm: item.launch,
                miniProgramName: item.title,
              }
              navigate(ROUTE_PATHS.LAUNCHPAD, { state })
            }}
          >
            <div className={styles.cover}>
              <span className={styles.mark} aria-hidden>
                <RobotMark />
              </span>
              <strong className={styles.coverName}>{item.coverName}</strong>
              <span className={styles.coverTagline}>{item.coverTagline}</span>
              <span className={styles.coverSlogan}>{item.coverSlogan}</span>
            </div>
            <div className={styles.cardTitle}>
              <span className={styles.cardMark} aria-hidden>
                <RobotMark />
              </span>
              <h2>{item.title}</h2>
            </div>
            <p className={styles.desc}>{item.description}</p>
          </button>
        ))}
      </div>
    </div>
  )
}

function RobotMark() {
  return (
    <svg viewBox="0 0 24 24" className={styles.robot} fill="none">
      <rect x="4" y="7" width="16" height="12" rx="3" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="9" cy="13" r="1.3" fill="currentColor" />
      <circle cx="15" cy="13" r="1.3" fill="currentColor" />
      <path d="M12 7V4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="12" cy="3.2" r="1.1" fill="currentColor" />
    </svg>
  )
}
