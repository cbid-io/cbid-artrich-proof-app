import { useEffect, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Spin, Avatar } from 'antd'
import { CheckCircleFilled, UserOutlined } from '@ant-design/icons'
import { Hero } from './components/Hero'
import { AppreciationSection } from './components/AppreciationSection'
import { AssetCard } from '@/components/AssetCard'
import { AssetCover } from '@/components/AssetCover'
import { SectionHeader } from '@/components/SectionHeader'
import { useRecommendGoods } from '@/api/mall/hooks/useRecommendGoods'
import { useRecommendSymbols } from '@/api/symbol/hooks/useRecommendSymbols'
import { toSymbolGridCoin } from '@/utils/symbolGridCoin'
import { formatHkd } from '@/utils/format'
import { hueFromNumber, toPrice } from '@/utils/artwork'
import { ROUTE_PATHS } from '@/router/routes'
import type { HeroLot } from './components/Hero'
import styles from './index.module.css'

const FEATURED_ASSET_LIMIT = 6
const FEATURED_COIN_LIMIT = 6
const FEATURED_RECOMMEND_PARAMS = { pageIndex: 1, pageSize: FEATURED_ASSET_LIMIT } as const
const FEATURED_SYMBOL_PARAMS = { pageIndex: 1, pageSize: FEATURED_COIN_LIMIT } as const

/** 首页：主视觉 + 臻品鉴赏 + 精选资产 + 精选代币 */
export function Home() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { run: fetchRecommend, data: recommendList, loading: recommendLoading } =
    useRecommendGoods(FEATURED_RECOMMEND_PARAMS)
  const {
    run: fetchSymbols,
    data: symbolList,
    loading: symbolLoading,
  } = useRecommendSymbols(FEATURED_SYMBOL_PARAMS)

  useEffect(() => {
    fetchRecommend(FEATURED_RECOMMEND_PARAMS).catch(() => {})
    fetchSymbols(FEATURED_SYMBOL_PARAMS).catch(() => {})
  }, [fetchRecommend, fetchSymbols])

  const featuredAssets = useMemo(
    () => (recommendList ?? []).slice(0, FEATURED_ASSET_LIMIT),
    [recommendList],
  )
  const heroLots = useMemo<HeroLot[]>(
    () =>
      featuredAssets.map((goods) => ({
        id: goods.number,
        title: goods.title,
        catalogText: `NO. ${goods.number}`,
        eraText: goods.era?.trim() ?? '',
        priceText: formatHkd(toPrice(goods.nowPrice)),
        coverImageSrc: goods.image || goods.smallImage,
        hue: hueFromNumber(goods.number),
        detailPath: `${ROUTE_PATHS.ART}/${encodeURIComponent(goods.nftContractAddress ?? '-')}/${goods.nftTokenId ?? 0}`,
      })),
    [featuredAssets],
  )
  const graduatedLabel = t('leaderboard.graduated')
  const featuredCoins = useMemo(
    () =>
      (symbolList ?? [])
        .slice(0, FEATURED_COIN_LIMIT)
        .map((item) => toSymbolGridCoin(item, graduatedLabel)),
    [symbolList, graduatedLabel],
  )
  const showFeaturedLoading = recommendLoading && featuredAssets.length === 0
  const showCoinLoading = symbolLoading && featuredCoins.length === 0

  return (
    <div className={styles.page}>
      <Hero lots={heroLots} lotsLoading={showFeaturedLoading} />

      <AppreciationSection />

      <section>
        <SectionHeader
          plain
          title={t('home.featured')}
          moreText={t('common.viewMore')}
          onMore={() => navigate(ROUTE_PATHS.LIBRARY)}
        />
        <div className={styles.grid}>
          {showFeaturedLoading ? (
            <div className={styles.loading}>
              <Spin tip={t('common.loading')} />
            </div>
          ) : (
            featuredAssets.map((goods) => (
              <AssetCard key={goods.number} goods={goods} layout="horizontal" />
            ))
          )}
        </div>
      </section>

      <section>
        <SectionHeader
          plain
          title={t('home.featuredCoins')}
          sub={t('trade.sub')}
          moreText={t('common.viewMore')}
          onMore={() => navigate(ROUTE_PATHS.TRADE)}
        />
        <div className={styles.coinGrid}>
          {showCoinLoading ? (
            <div className={styles.loading}>
              <Spin tip={t('common.loading')} />
            </div>
          ) : (
            featuredCoins.map((coin) => (
              <article
                key={coin.id}
                className={styles.coinCard}
                onClick={() => navigate(`${ROUTE_PATHS.TRADE}/${coin.id}`)}
              >
                <div className={styles.coinVisual}>
                  <AssetCover
                    hue={coin.hue}
                    coverImageSrc={coin.coverImageSrc}
                    showMaMark={false}
                    className={styles.coinCover}
                  />
                  {coin.isCurve ? (
                    coin.progress ? (
                      <span className={styles.ringBadge} title={coin.progress.text}>
                        <svg className={styles.ringSvg} viewBox="0 0 36 36" aria-hidden>
                          <circle className={styles.ringTrack} cx="18" cy="18" r="14" />
                          <circle
                            className={styles.ringFill}
                            cx="18"
                            cy="18"
                            r="14"
                            strokeDasharray={`${coin.progressDash} 87.96`}
                          />
                        </svg>
                        <span className={styles.ringText}>{coin.progressRingText}</span>
                      </span>
                    ) : null
                  ) : (
                    <span className={styles.graduatedBadge} title={coin.graduatedText ?? undefined}>
                      <CheckCircleFilled />
                    </span>
                  )}
                  {coin.isLive && (
                    <span className={styles.liveBadge}>
                      <span className={styles.liveIcon} />
                      {t('trade.live')}
                    </span>
                  )}
                </div>

                <div className={styles.coinInfo}>
                  <div className={styles.coinTitle}>{coin.nameText}</div>
                  <div className={styles.metaLine}>
                    <span className={styles.metaLabel}>{t('trade.contract')}</span>
                    <span className={styles.metaValue}>{coin.token}</span>
                  </div>
                </div>

                <div className={styles.gridMetrics}>
                  <span className={styles.metric}>
                    <span className={styles.metricLabel}>BONUS</span>
                    <span className={styles.metricValue}>{coin.bonusLineText}</span>
                  </span>
                  <span className={styles.metric}>
                    <span className={styles.metricLabel}>MC</span>
                    <span className={styles.metricValue}>{coin.marketCapText}</span>
                  </span>
                  <span className={`${styles.metric} ${styles[coin.change24hTone]}`}>
                    <span className={styles.metricLabel}>24H</span>
                    <span className={styles.metricValue}>{coin.change24hText}</span>
                  </span>
                </div>

                <div className={styles.coinFooter}>
                  <span className={styles.footerCreator}>
                    <Avatar
                      className={styles.creatorAvatar}
                      size={16}
                      icon={<UserOutlined />}
                    />
                    <span className={styles.footerCreatorValue}>{coin.creator}</span>
                  </span>
                  <span className={styles.coinAge}>
                    <svg className={styles.leaf} viewBox="0 0 24 24" aria-hidden>
                      <path
                        fill="currentColor"
                        d="M17 8C8 10 5.9 16.17 3.82 21.34L5.71 22l1.08-2.58C8.5 17.5 11 15 17 15c0-2.2 0-4.33 0-7zM12 2C9.24 2 7 4.24 7 7c0 2.76 2.24 5 5 5s5-2.24 5-5c0-2.76-2.24-5-5-5z"
                      />
                    </svg>
                    {coin.age}
                  </span>
                </div>
              </article>
            ))
          )}
        </div>
      </section>
    </div>
  )
}
