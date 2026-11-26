import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Avatar, Spin } from 'antd'
import { CheckCircleFilled, UserOutlined } from '@ant-design/icons'
import { AssetCover } from '@/components/AssetCover'
import { SectionHeader } from '@/components/SectionHeader'
import { TradeToolbar, type TradeFilterTab, type TradeViewMode } from '@/pages/Trade/TradeToolbar'
import { getTradeListCache } from '@/api/symbol/tradeListCache'
import { SYMBOL_TABLE_DASH, toSymbolTableRow } from '@/utils/symbolTableRow'
import { toSymbolGridCoin } from '@/utils/symbolGridCoin'
import { ROUTE_PATHS } from '@/router/routes'
import { useTradeList } from '@/pages/Trade/hooks/useTradeList'
import styles from './index.module.css'

/** 交易：可交易 RWA 代币列表（symbol/search） */
export function Trade() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const cached = getTradeListCache()

  const [viewMode, setViewMode] = useState<TradeViewMode>(cached?.viewMode ?? 'grid')
  const [filterTab, setFilterTab] = useState<TradeFilterTab>(() => {
    const cachedTab = cached?.filterTab
    if (cachedTab === 'curveNew' || cachedTab === 'launchedQuality') return cachedTab
    return 'hot'
  })

  const { list, loading, loadingMore, hasMore, sentinelRef, onFilterTabChange: loadForTab } =
    useTradeList(viewMode, filterTab)

  const graduatedLabel = t('leaderboard.graduated')
  const gridCoins = useMemo(
    () => list.map((item) => toSymbolGridCoin(item, graduatedLabel)),
    [list, graduatedLabel],
  )
  const tableRows = useMemo(
    () => list.map((item) => toSymbolTableRow(item, graduatedLabel)),
    [list, graduatedLabel],
  )
  const showInitialLoading = loading && list.length === 0

  const goDetail = (id: string) => navigate(`${ROUTE_PATHS.TRADE}/${id}`)

  const onFilterTabChange = (tab: TradeFilterTab) => {
    setFilterTab(tab)
    loadForTab(tab)
  }

  return (
    <div className={styles.page}>
      <SectionHeader title={t('menu.trade')} sub={t('trade.sub')} />

      <TradeToolbar
        filterTab={filterTab}
        onFilterTabChange={onFilterTabChange}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
      />

      {showInitialLoading ? (
        <div className={styles.empty}>
          <Spin tip={t('common.loading')} />
        </div>
      ) : list.length === 0 ? (
        <p className={styles.empty}>{t('trade.empty')}</p>
      ) : viewMode === 'grid' ? (
        <>
          <div className={styles.grid}>
            {gridCoins.map((coin) => (
              <article key={coin.id} className={styles.card} onClick={() => goDetail(coin.id)}>
                <div className={styles.visual}>
                  <AssetCover
                    hue={coin.hue}
                    coverImageSrc={coin.coverImageSrc}
                    showMaMark={false}
                    className={styles.cover}
                  />
                  <div className={styles.valuationBar}>
                    <span className={styles.valuationAmount}>
                      <span className={styles.valuationValue}>{coin.bonusAmountText}</span>
                      {coin.bonusUnitText ? (
                        <span className={styles.valuationUnit}>{coin.bonusUnitText}</span>
                      ) : null}
                    </span>
                    <span className={styles.valuationLabel}>{'BONUS'}</span>
                  </div>
                  <div className={styles.chartOverlay} />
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

                <div className={styles.info}>
                  <div className={styles.title}>{coin.nameText}</div>
                  <div className={styles.metaLine}>
                    <span className={styles.metaLabel}>{t('trade.contract')}</span>
                    <span className={styles.metaValue}>{coin.token}</span>
                  </div>
                </div>

                <div className={styles.gridMetrics}>
                  <span className={styles.metric}>
                    <span className={styles.metricLabel}>MC</span>
                    <span className={styles.metricValue}>{coin.marketCapText}</span>
                  </span>
                  <span className={`${styles.metric} ${styles[coin.change24hTone]}`}>
                    <span className={styles.metricLabel}>24H</span>
                    <span className={styles.metricValue}>{coin.change24hText}</span>
                  </span>
                </div>

                <div className={styles.footer}>
                  <span className={styles.footerCreator}>
                    <Avatar
                      className={styles.creatorAvatar}
                      size={16}
                      icon={<UserOutlined />}
                    />
                    <span className={styles.footerCreatorValue}>{coin.creator}</span>
                  </span>
                  <span className={styles.age}>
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
            ))}
          </div>
          <div ref={sentinelRef} className={styles.sentinel}>
            {loadingMore ? <Spin size="small" tip={t('common.loading')} /> : null}
            {!hasMore && !loadingMore ? (
              <span className={styles.endHint}>{t('trade.noMore')}</span>
            ) : null}
          </div>
        </>
      ) : (
        <>
          <div className={styles.boardWrap}>
            <div className={styles.board}>
              <div className={`${styles.row} ${styles.head}`}>
                <span>{t('leaderboard.asset')}</span>
                <span>{t('leaderboard.price')}</span>
                <span>{t('leaderboard.progress')}</span>
                <span>{t('leaderboard.marketCap')}</span>
                <span>{t('leaderboard.volume24h')}</span>
                <span>{t('leaderboard.holders')}</span>
                <span>{t('leaderboard.liq')}</span>
                <span>{t('leaderboard.change5m')}</span>
                <span>{t('leaderboard.change1h')}</span>
                <span>{t('leaderboard.change4h')}</span>
                <span>{t('leaderboard.change24h')}</span>
              </div>

              {tableRows.map((row) => (
                <div
                  key={row.token}
                  className={styles.row}
                  onClick={() => goDetail(row.token)}
                >
                  <span className={styles.assetCell}>
                    <AssetCover
                      hue={row.hue}
                      coverImageSrc={row.symbolImage}
                      showMaMark={false}
                      className={styles.tableCover}
                    />
                    <span className={styles.nameCol}>
                      <span className={styles.name}>{row.nameText}</span>
                      <span className={styles.creatorRow}>
                        <Avatar
                          className={styles.creatorAvatar}
                          size={16}
                          icon={<UserOutlined />}
                        />
                        <span className={styles.creatorText}>{row.creatorText}</span>
                      </span>
                    </span>
                  </span>
                  <span className={styles.val}>{row.priceText}</span>
                  <span className={styles.progressCell}>
                    {row.isCurve ? (
                      row.progress ? (
                        <>
                          <span className={styles.bar}>
                            <span className={styles.fill} style={{ width: `${row.progress.width}%` }} />
                          </span>
                          <span className={styles.progressText}>{row.progress.text}</span>
                        </>
                      ) : (
                        SYMBOL_TABLE_DASH
                      )
                    ) : (
                      <span className={styles.graduated}>{row.graduatedText}</span>
                    )}
                  </span>
                  <span className={styles.val}>{row.marketCapText}</span>
                  <span className={styles.val}>{row.volume24hText}</span>
                  <span className={styles.val}>{row.holdersText}</span>
                  <span className={styles.val}>{row.liquidityText}</span>
                  <span className={`${styles.val} ${styles[row.change5mTone]}`}>{row.change5mText}</span>
                  <span className={`${styles.val} ${styles[row.change1hTone]}`}>{row.change1hText}</span>
                  <span className={`${styles.val} ${styles[row.change4hTone]}`}>{row.change4hText}</span>
                  <span className={`${styles.val} ${styles[row.change24hTone]}`}>{row.change24hText}</span>
                </div>
              ))}
            </div>
          </div>
          <div ref={sentinelRef} className={styles.sentinel}>
            {loadingMore ? <Spin size="small" tip={t('common.loading')} /> : null}
            {!hasMore && !loadingMore ? (
              <span className={styles.endHint}>{t('trade.noMore')}</span>
            ) : null}
          </div>
        </>
      )}
    </div>
  )
}
