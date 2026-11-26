import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { FileTextOutlined } from '@ant-design/icons'
import { ROUTE_PATHS } from '@/router/routes'
import type { LaunchpadLocationState } from '@/pages/Launchpad/types'
import { MINI_PROGRAMS, type MiniProgramKind } from './mock'
import styles from './index.module.css'

/** 小程序：按创建代币 / 建池发行两类展示本地列表 */
export function MiniProgram() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [kind, setKind] = useState<MiniProgramKind>('pool')

  const view = useMemo(() => {
    const items = MINI_PROGRAMS.filter((item) => item.kind === kind).map((item) => ({
      ...item,
      badgeText: t(item.kind === 'token' ? 'miniProgram.tokenBadge' : 'miniProgram.poolBadge'),
    }))
    return {
      countText: t('miniProgram.count', { count: items.length }),
      tabs: [
        {
          id: 'pool' as const,
          label: t('miniProgram.pool'),
          badge: t('miniProgram.poolBadge'),
          active: kind === 'pool',
        },
        {
          id: 'token' as const,
          label: t('miniProgram.token'),
          badge: t('miniProgram.tokenBadge'),
          active: kind === 'token',
        },
      ],
      items,
    }
  }, [kind, t])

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
          {view.tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={tab.active}
              className={tab.active ? `${styles.filter} ${styles.filterActive}` : styles.filter}
              onClick={() => setKind(tab.id)}
            >
              <span>{tab.label}</span>
              <span className={tab.id === 'pool' ? `${styles.tabBadge} ${styles.tabBadgePool}` : styles.tabBadge}>
                {tab.badge}
              </span>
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
                launchMode: item.kind === 'token' ? 'curve' : 'pool',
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
              <span
                className={
                  item.kind === 'pool' ? `${styles.kindBadge} ${styles.kindBadgePool}` : styles.kindBadge
                }
              >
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
