import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useLocation, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { SearchOutlined } from '@ant-design/icons'
import { Spin } from 'antd'
import { useMixSearch } from '@/api/mall/hooks/useMixSearch'
import { formatHkd } from '@/utils/format'
import { formatAmountBnbCompact } from '@/utils/symbolTableRow'
import { ROUTE_PATHS } from '@/router/routes'
import { launchDraftNavigate, readLaunchDraft } from '@/pages/Launchpad/draft'
import styles from './index.module.css'

interface SearchModalProps {
  open: boolean
  onClose: () => void
}

type MixRow = {
  key: string
  kind: 'symbol' | 'goods'
  imageSrc?: string
  title: string
  sub: string
  meta: string
  href: string
}

function toPrice(value?: number | string): number {
  if (value == null || value === '') return 0
  const n = Number(value)
  return Number.isFinite(n) ? n : 0
}

/** 全局搜索弹窗：混合搜代币与艺术品 */
export function SearchModal({ open, onClose }: SearchModalProps) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const location = useLocation()
  const inputRef = useRef<HTMLInputElement>(null)
  const [keyword, setKeyword] = useState('')
  const { data, loading, search, reset } = useMixSearch()

  useEffect(() => {
    if (!open) return
    inputRef.current?.focus()
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [open])

  useEffect(() => {
    if (!open) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open, onClose])

  useEffect(() => {
    if (!open) {
      setKeyword('')
      reset()
    }
  }, [open, reset])

  useEffect(() => {
    if (!open) return
    const timer = window.setTimeout(() => {
      search(keyword).catch(() => {})
    }, 280)
    return () => window.clearTimeout(timer)
  }, [keyword, open, search])

  const symbolRows = useMemo<MixRow[]>(
    () =>
      (data.symbols ?? []).map((item) => ({
        key: `s-${item.token}`,
        kind: 'symbol' as const,
        imageSrc: item.symbolImage,
        title: item.symbol ? `$${item.symbol}` : item.name || item.token,
        sub: item.name || item.token,
        meta: formatAmountBnbCompact(item.marketCap),
        href: `${ROUTE_PATHS.TRADE}/${encodeURIComponent(item.token)}`,
      })),
    [data.symbols],
  )

  const goodsRows = useMemo<MixRow[]>(
    () =>
      (data.goods ?? []).map((item) => {
        const contract = item.nftContractAddress || '-'
        const tokenId = item.nftTokenId != null ? String(item.nftTokenId) : '0'
        return {
          key: `g-${item.number}`,
          kind: 'goods' as const,
          imageSrc: item.smallImage || item.image,
          title: item.title,
          sub: item.number,
          meta: formatHkd(toPrice(item.nowPrice)),
          href: `${ROUTE_PATHS.ART}/${encodeURIComponent(contract)}/${tokenId}`,
        }
      }),
    [data.goods],
  )

  const go = (href: string) => {
    onClose()
    const draft = href.startsWith(`${ROUTE_PATHS.ART}/`)
      ? readLaunchDraft(location.state)
      : undefined
    navigate(href, launchDraftNavigate(draft))
  }

  if (!open) return null

  const trimmed = keyword.trim()
  const showEmpty = !!trimmed && !loading && symbolRows.length === 0 && goodsRows.length === 0

  return createPortal(
    <div className={styles.overlay} onClick={onClose} role="presentation">
      <div
        className={styles.panel}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={t('topbar.searchPlaceholder')}
      >
        <div className={styles.panelTop}>
          <div className={styles.searchBox}>
            <SearchOutlined className={styles.searchIcon} />
            <input
              ref={inputRef}
              type="search"
              className={styles.searchInput}
              placeholder={t('topbar.searchPlaceholder')}
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
            />
          </div>
          <button
            type="button"
            className={styles.closeBtn}
            aria-label={t('topbar.searchModal.close')}
            title={t('topbar.searchModal.close')}
            onClick={onClose}
          >
            <kbd className={styles.closeKbd}>Esc</kbd>
          </button>
        </div>

        <div className={styles.body}>
          {!trimmed ? (
            <p className={styles.hint}>{t('topbar.searchModal.hint')}</p>
          ) : loading ? (
            <div className={styles.loading}>
              <Spin tip={t('common.loading')} />
            </div>
          ) : showEmpty ? (
            <p className={styles.empty}>{t('topbar.searchModal.noResult')}</p>
          ) : (
            <>
              {symbolRows.length > 0 && (
                <section className={styles.section}>
                  <div className={styles.sectionHead}>
                    <h3 className={styles.sectionTitle}>{t('topbar.searchModal.tokens')}</h3>
                  </div>
                  <div className={styles.grid}>
                    {symbolRows.map((row) => (
                      <button
                        key={row.key}
                        type="button"
                        className={styles.card}
                        onClick={() => go(row.href)}
                      >
                        {row.imageSrc ? (
                          <img src={row.imageSrc} alt="" className={styles.cover} />
                        ) : (
                          <span className={styles.coverFallback}>{row.title.slice(0, 1)}</span>
                        )}
                        <div className={styles.info}>
                          <div className={styles.title}>{row.title}</div>
                          <div className={styles.sub}>{row.sub}</div>
                          <div className={styles.meta}>{row.meta}</div>
                        </div>
                      </button>
                    ))}
                  </div>
                </section>
              )}
              {goodsRows.length > 0 && (
                <section className={styles.section}>
                  <div className={styles.sectionHead}>
                    <h3 className={styles.sectionTitle}>{t('topbar.searchModal.arts')}</h3>
                  </div>
                  <div className={styles.grid}>
                    {goodsRows.map((row) => (
                      <button
                        key={row.key}
                        type="button"
                        className={styles.card}
                        onClick={() => go(row.href)}
                      >
                        {row.imageSrc ? (
                          <img src={row.imageSrc} alt="" className={styles.cover} />
                        ) : (
                          <span className={styles.coverFallback}>{row.title.slice(0, 1)}</span>
                        )}
                        <div className={styles.info}>
                          <div className={styles.title}>{row.title}</div>
                          <div className={styles.sub}>{row.sub}</div>
                          <div className={styles.meta}>{row.meta}</div>
                        </div>
                      </button>
                    ))}
                  </div>
                </section>
              )}
            </>
          )}
        </div>
      </div>
    </div>,
    document.body,
  )
}
