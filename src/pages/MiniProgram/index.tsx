import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { FileTextOutlined } from '@ant-design/icons'
import { ROUTE_PATHS } from '@/router/routes'
import type { LaunchpadLocationState } from '@/pages/Launchpad/types'
import { MINI_PROGRAMS } from './mock'
import styles from './index.module.css'

/** 小程序：只展示建池发行、直接入池 */
export function MiniProgram() {
  const { t } = useTranslation()
  const navigate = useNavigate()

  const view = useMemo(() => {
    const items = MINI_PROGRAMS.map((item) => ({
      ...item,
      coverName: t(`miniProgram.items.${item.id}.coverName`),
      coverTagline: t(`miniProgram.items.${item.id}.coverTagline`),
      coverSlogan: t(`miniProgram.items.${item.id}.coverSlogan`),
      title: t(`miniProgram.items.${item.id}.title`),
      description: t(`miniProgram.items.${item.id}.description`),
      badgeText: t('miniProgram.poolBadge'),
    }))
    return {
      countText: t('miniProgram.count', { count: items.length }),
      tab: {
        label: t('miniProgram.pool'),
        badge: t('miniProgram.poolBadge'),
      },
      items,
    }
  }, [t])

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
        <div className={styles.filters} role="tablist">
          <button type="button" role="tab" aria-selected className={`${styles.filter} ${styles.filterActive}`}>
            <span>{view.tab.label}</span>
            <span className={`${styles.tabBadge} ${styles.tabBadgePool}`}>{view.tab.badge}</span>
          </button>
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
                <GavelMark />
              </span>
              <strong className={styles.coverName}>{item.coverName}</strong>
              <span className={styles.coverTagline}>{item.coverTagline}</span>
              <span className={styles.coverSlogan}>{item.coverSlogan}</span>
            </div>
            <div className={styles.cardTitle}>
              <span className={styles.cardMark} aria-hidden>
                <GavelMark small />
              </span>
              <h2>{item.title}</h2>
              <span className={`${styles.kindBadge} ${styles.kindBadgePool}`}>
                {item.badgeText}
              </span>
            </div>
            <p className={styles.desc}>{item.description}</p>
          </button>
        ))}
      </div>
    </div>
  )
}

function GavelMark({ small = false }: { small?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className={small ? styles.gavelSmall : styles.gavel} fill="none">
      <g transform="rotate(-38 12 10)">
        <rect x="7" y="2.5" width="10" height="5" rx="1.1" stroke="currentColor" strokeWidth="1.6" />
        <path d="M12 7.5v12" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      </g>
      <path d="M3.5 20.8h8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  )
}
