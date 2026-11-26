import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { RightOutlined } from '@ant-design/icons'
import { AssetCover } from '@/components/AssetCover'
import { ROUTE_PATHS } from '@/router/routes'
import styles from './index.module.css'

/** 主视觉右侧图录条，字段在首页数据层算好 */
export interface HeroLot {
  id: string
  title: string
  catalogText: string
  eraText: string
  priceText: string
  coverImageSrc?: string
  hue: number
  detailPath: string
}

interface HeroProps {
  lots: HeroLot[]
  lotsLoading: boolean
}

const ROTATE_MS = 4500

/** 首页主视觉：左侧主张，右侧一次展示一只精选代币并自动轮播 */
export function Hero({ lots, lotsLoading }: HeroProps) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const [reduceMotion] = useState(
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  const showBoard = lotsLoading || lots.length > 0
  const slideCount = lots.length
  const safeIndex = slideCount === 0 ? 0 : index % slideCount
  const activeLot = lots[safeIndex]
  const pagerText =
    slideCount > 1
      ? `${String(safeIndex + 1).padStart(2, '0')}/${String(slideCount).padStart(2, '0')}`
      : ''
  const dots = lots.map((lot, slideIndex) => ({
    id: lot.id,
    label: lot.catalogText,
    active: slideIndex === safeIndex,
    slideIndex,
  }))

  useEffect(() => {
    setIndex(0)
  }, [lotsLoading, slideCount])

  useEffect(() => {
    if (paused || reduceMotion || slideCount <= 1 || lotsLoading) return
    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % slideCount)
    }, ROTATE_MS)
    return () => window.clearInterval(timer)
  }, [paused, reduceMotion, slideCount, lotsLoading, lots])

  return (
    <section className={styles.hero}>
      <div className={styles.copy}>
        <div className={styles.status}>
          <span className={styles.chain}>BNB</span>
          <span className={styles.eyebrow}>{t('home.eyebrow')}</span>
        </div>
        <h1 className={styles.title}>{t('home.titleMain')}</h1>
        <p className={styles.subtitle}>{t('home.subtitle')}</p>
        <div className={styles.actions}>
          <button
            type="button"
            className={styles.primary}
            onClick={() => navigate(ROUTE_PATHS.LIBRARY)}
          >
            <span>{t('home.exploreLibrary')}</span>
            <RightOutlined className={styles.primaryArrow} />
          </button>
          <button
            type="button"
            className={styles.secondary}
            onClick={() => navigate(ROUTE_PATHS.TRADE)}
          >
            {t('menu.trade')}
          </button>
        </div>
      </div>

      {showBoard ? (
        <div
          className={paused ? `${styles.board} ${styles.boardPaused}` : styles.board}
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocus={() => setPaused(true)}
          onBlur={() => setPaused(false)}
        >
          <div className={styles.boardHead}>
            <span>{t('home.featuredCoins')}</span>
            <span className={styles.boardMeta}>
              {pagerText ? <span className={styles.pager}>{pagerText}</span> : null}
              {dots.length > 1
                ? dots.map((dot) => (
                    <button
                      key={dot.id}
                      type="button"
                      className={dot.active ? `${styles.dot} ${styles.dotActive}` : styles.dot}
                      aria-label={dot.label}
                      aria-current={dot.active ? 'true' : undefined}
                      onClick={() => setIndex(dot.slideIndex)}
                    />
                  ))
                : null}
              <span className={styles.boardLive}>
                <span className={styles.liveDot} />
                {t('trade.live')}
              </span>
            </span>
            {slideCount > 1 && !lotsLoading && !reduceMotion ? (
              <span
                key={`${safeIndex}-${paused ? 'paused' : 'run'}`}
                className={styles.progress}
                style={{ animationDuration: `${ROTATE_MS}ms` }}
              />
            ) : null}
          </div>
          {lotsLoading || !activeLot ? (
            <div className={styles.lotSkeleton}>
              <span className={styles.skelThumb} />
              <span className={styles.skelLines}>
                <span />
                <span />
              </span>
            </div>
          ) : (
            <button
              key={activeLot.id}
              type="button"
              className={styles.lot}
              onClick={() => navigate(activeLot.detailPath)}
            >
              <span className={styles.thumb}>
                <AssetCover
                  hue={activeLot.hue}
                  coverImageSrc={activeLot.coverImageSrc}
                  showMaMark={false}
                  height="100%"
                  className={styles.thumbCover}
                />
              </span>
              <span className={styles.lotBody}>
                <span className={styles.lotTop}>
                  <span className={styles.lotCatalog}>{activeLot.catalogText}</span>
                  <span className={styles.lotPrice}>{activeLot.priceText}</span>
                </span>
                <span className={styles.lotTitle}>{activeLot.title}</span>
                {activeLot.eraText ? <span className={styles.lotEra}>{activeLot.eraText}</span> : null}
              </span>
            </button>
          )}
        </div>
      ) : null}
    </section>
  )
}
