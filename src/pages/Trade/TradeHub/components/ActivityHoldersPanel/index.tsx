import { useTranslation } from 'react-i18next'
import type { UIEvent } from 'react'
import { formatNumber, shortenAddress } from '@/utils/format'
import type { SymbolTradeRow } from '@/utils/symbolTradeRow'
import type { TradeHubHolder } from '@/pages/Trade/TradeHub/hooks/useTradeHubHolders'
import type { TradeHubPanelTab } from '@/pages/Trade/TradeHub/hooks/useTradeHubActivity'
import styles from '../../index.module.css'

interface ActivityHoldersPanelProps {
  panelTab: TradeHubPanelTab
  onPanelTabChange: (tab: TradeHubPanelTab) => void
  tradeRows: SymbolTradeRow[]
  tradeLoading: boolean
  tradeLoadingMore: boolean
  tradeHasMore: boolean
  onTradeScroll: (e: UIEvent<HTMLDivElement>) => void
  holderList: TradeHubHolder[]
  holderLoading: boolean
}

/** 「交易动态 / 持币地址」卡片 */
export function ActivityHoldersPanel({
  panelTab,
  onPanelTabChange,
  tradeRows,
  tradeLoading,
  tradeLoadingMore,
  tradeHasMore,
  onTradeScroll,
  holderList,
  holderLoading,
}: ActivityHoldersPanelProps) {
  const { t } = useTranslation()

  return (
    <div className={`${styles.card} ${styles.holdersSection}`}>
      <div className={styles.panelTabs}>
        <button
          type="button"
          className={`${styles.panelTab} ${panelTab === 'activity' ? styles.panelTabActive : ''}`}
          onClick={() => onPanelTabChange('activity')}
        >
          {t('trade.activityTab')}
        </button>
        <button
          type="button"
          className={`${styles.panelTab} ${panelTab === 'holders' ? styles.panelTabActive : ''}`}
          onClick={() => onPanelTabChange('holders')}
        >
          {t('trade.holdersTab')}
        </button>
      </div>

      <div className={styles.panelBody}>
        {panelTab === 'activity' ? (
          <>
            <div className={styles.activityHead}>
              <span>{t('trade.activity.side')}</span>
              <span>{t('trade.activity.trader')}</span>
              <span>{t('trade.activity.amount')}</span>
              <span>{t('trade.activity.bnb')}</span>
              <span>{t('trade.activity.price')}</span>
              <span>{t('trade.activity.time')}</span>
            </div>
            <div className={styles.panelScroll} onScroll={onTradeScroll}>
              {tradeLoading && tradeRows.length === 0 ? (
                <div className={styles.panelHint}>{t('trade.activity.loading')}</div>
              ) : tradeRows.length === 0 ? (
                <div className={styles.panelHint}>{t('trade.activity.empty')}</div>
              ) : (
                <>
                  {tradeRows.map((row) => (
                    <div key={row.key} className={styles.activityRow}>
                      <span
                        className={row.sideClass === 'buy' ? styles.activityBuy : styles.activitySell}
                      >
                        {row.sideText}
                      </span>
                      <span className={styles.activityTrader}>{row.traderText}</span>
                      <span className={styles.activityNum}>{row.tokenAmountText}</span>
                      <span className={styles.activityNum}>{row.bnbAmountText}</span>
                      <span className={styles.activityNum}>{row.priceText}</span>
                      <span className={styles.activityTime}>{row.timeText}</span>
                    </div>
                  ))}
                  {tradeLoadingMore ? (
                    <div className={styles.panelHint}>{t('trade.activity.loading')}</div>
                  ) : null}
                  {!tradeHasMore && tradeRows.length > 0 ? (
                    <div className={styles.panelHint}>{t('trade.activity.noMore')}</div>
                  ) : null}
                </>
              )}
            </div>
          </>
        ) : (
          <>
            <div className={styles.holderHead}>
              <span>{t('trade.holder.address')}</span>
              <span>{t('trade.holder.balance')}</span>
              <span>{t('trade.holder.pct')}</span>
            </div>
            <div className={styles.panelScroll}>
              {holderLoading && holderList.length === 0 ? (
                <div className={styles.panelHint}>{t('trade.holder.loading')}</div>
              ) : holderList.length === 0 ? (
                <div className={styles.panelHint}>{t('trade.holder.empty')}</div>
              ) : (
                <div className={styles.holderList}>
                  {holderList.map((item) => (
                    <div key={item.address} className={styles.holderRow}>
                      <span className={styles.holderAddress}>{shortenAddress(item.address, 6)}</span>
                      <span className={styles.holderBalance}>{formatNumber(item.balance)}</span>
                      <span className={styles.holderPct}>{item.pct.toFixed(1)}%</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
