import { useTranslation } from 'react-i18next'
import { Avatar, Spin } from 'antd'
import { UserOutlined } from '@ant-design/icons'
import { AssetCover } from '@/components/AssetCover'
import type { SymbolHoldingRow } from '@/utils/symbolHoldingRow'
import styles from '../../index.module.css'

interface HoldingsTableProps {
  rows: SymbolHoldingRow[]
  showLoading: boolean
  claimingToken: string | null
  onClaim: (token: string) => void
  onTrade: (token: string) => void
}

/** 「我的持仓」表格：资产 / 持仓数量 / 市值 / 24H 涨跌 / 领分红与交易操作 */
export function HoldingsTable({ rows, showLoading, claimingToken, onClaim, onTrade }: HoldingsTableProps) {
  const { t } = useTranslation()

  return (
    <div className={styles.holdings}>
      <div className={styles.holdingsTable}>
        <div className={`${styles.hRow} ${styles.hHead}`}>
          <span>{t('portfolio.asset')}</span>
          <span>{t('portfolio.shares')}</span>
          <span>{t('portfolio.marketValue')}</span>
          <span>{t('asset.change24h')}</span>
          <span />
        </div>
        {showLoading ? (
          <div className={styles.empty}>
            <Spin tip={t('common.loading')} />
          </div>
        ) : rows.length === 0 ? (
          <p className={styles.empty}>{t('portfolio.emptyHoldings')}</p>
        ) : (
          rows.map((row) => (
            <div key={row.token} className={`${styles.hRow} ${styles.coinRow}`} onClick={() => onTrade(row.token)}>
              <span className={styles.hAsset}>
                <AssetCover
                  hue={row.hue}
                  coverImageSrc={row.symbolImage}
                  showMaMark={false}
                  className={styles.hCover}
                />
                <span className={styles.hName}>
                  <span className={styles.coinName}>{row.nameText}</span>
                  <span className={styles.creatorRow}>
                    <Avatar className={styles.creatorAvatar} size={16} icon={<UserOutlined />} />
                    <span className={styles.creatorText}>{row.creatorText}</span>
                  </span>
                </span>
              </span>
              <span className={styles.hCell}>{row.sharesText}</span>
              <span className={styles.hCell}>{row.marketValueText}</span>
              <span
                className={row.change24hTone === 'flat' ? styles.hCell : styles[row.change24hTone]}
              >
                {row.change24hText}
              </span>
              <span className={styles.hActions}>
                <button
                  type="button"
                  className={styles.tradeBtn}
                  disabled={claimingToken != null}
                  onClick={(e) => {
                    e.stopPropagation()
                    onClaim(row.token)
                  }}
                >
                  {claimingToken === row.token ? t('portfolio.claiming') : t('portfolio.claimDividend')}
                </button>
                <button
                  type="button"
                  className={styles.tradeBtn}
                  onClick={(e) => {
                    e.stopPropagation()
                    onTrade(row.token)
                  }}
                >
                  {t('portfolio.trade')}
                </button>
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
