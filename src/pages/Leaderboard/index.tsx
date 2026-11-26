import { useEffect, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Spin, Avatar } from 'antd'
import { UserOutlined } from '@ant-design/icons'
import { AssetCover } from '@/components/AssetCover'
import { SectionHeader } from '@/components/SectionHeader'
import { useRankSymbols } from '@/api/symbol/hooks/useRankSymbols'
import {
  consumeLeaderboardListPreserveFlag,
  markLeaderboardListPreserveOnReturn,
  setLeaderboardListCache,
  trimLeaderboardListCache,
} from '@/api/symbol/leaderboardListCache'
import {
  SYMBOL_TABLE_DASH,
  toSymbolTableRow,
} from '@/utils/symbolTableRow'
import { ROUTE_PATHS, isTradeDetailPath } from '@/router/routes'
import styles from './index.module.css'

/** 排行榜：对齐内盘行情表头；无接口字段显示 - */
export function Leaderboard() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { run: fetchRank, data: rankList, loading, getSnapshot } = useRankSymbols()

  useEffect(() => {
    const preserve = consumeLeaderboardListPreserveFlag()
    if (preserve) return

    fetchRank({ retainList: true }).catch(() => {})
  }, [fetchRank])

  useEffect(() => {
    return () => {
      const snap = getSnapshot()
      setLeaderboardListCache({
        list: snap.list,
        preserveOnReturn: false,
      })

      const nextPath = window.location.pathname
      if (isTradeDetailPath(nextPath)) {
        markLeaderboardListPreserveOnReturn()
      } else if (nextPath !== ROUTE_PATHS.LEADERBOARD) {
        trimLeaderboardListCache()
      }
    }
  }, [getSnapshot])

  const graduatedLabel = t('leaderboard.graduated')
  const rows = useMemo(
    () => (rankList ?? []).map((item) => toSymbolTableRow(item, graduatedLabel)),
    [rankList, graduatedLabel],
  )
  const showLoading = loading && rows.length === 0

  return (
    <div className={styles.page}>
      <SectionHeader plain title={t('menu.leaderboard')} sub={t('leaderboard.sub')} />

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

          {showLoading ? (
            <div className={styles.loadingRow}>
              <Spin tip={t('common.loading')} />
            </div>
          ) : rows.length === 0 ? (
            <div className={styles.emptyRow}>{t('trade.empty')}</div>
          ) : (
            rows.map((row) => (
              <div
                key={row.token}
                className={styles.row}
                onClick={() => navigate(`${ROUTE_PATHS.TRADE}/${row.token}`)}
              >
                <span className={styles.assetCell}>
                  <AssetCover
                    hue={row.hue}
                    coverImageSrc={row.symbolImage}
                    showMaMark={false}
                    className={styles.cover}
                  />
                  <span className={styles.nameCol}>
                    <span className={styles.name}>{row.nameText}</span>
                    <span className={styles.creatorRow}>
                      <Avatar
                        className={styles.creatorAvatar}
                        size={16}
                        icon={<UserOutlined />}
                      />
                      <span className={styles.symbol}>{row.creatorText}</span>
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
            ))
          )}
        </div>
      </div>
    </div>
  )
}
