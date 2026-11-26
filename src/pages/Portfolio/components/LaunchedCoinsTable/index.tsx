import { useTranslation } from 'react-i18next'
import { Avatar, Spin } from 'antd'
import { UserOutlined } from '@ant-design/icons'
import { AssetCover } from '@/components/AssetCover'
import type { SymbolLaunchedRow } from '@/utils/symbolLaunchedRow'
import styles from '../../index.module.css'

interface LaunchedCoinsTableProps {
  rows: SymbolLaunchedRow[]
  showLoading: boolean
  onView: (token: string) => void
}

/** 「我发的币」表格：代币 / 价格 / 市值 / 持币人数 / 查看操作 */
export function LaunchedCoinsTable({ rows, showLoading, onView }: LaunchedCoinsTableProps) {
  const { t } = useTranslation()

  return (
    <div className={styles.holdings}>
      <div className={`${styles.holdingsTable} ${styles.launchedTable}`}>
        <div className={`${styles.hRow} ${styles.hHead}`}>
          <span>{t('trade.coin')}</span>
          <span>{t('trade.price')}</span>
          <span>{t('portfolio.marketValue')}</span>
          <span>{t('trade.holders')}</span>
          <span />
        </div>
        {showLoading ? (
          <div className={styles.empty}>
            <Spin tip={t('common.loading')} />
          </div>
        ) : rows.length === 0 ? (
          <p className={styles.empty}>{t('portfolio.emptyLaunched')}</p>
        ) : (
          rows.map((row) => (
            <div key={row.token} className={`${styles.hRow} ${styles.coinRow}`} onClick={() => onView(row.token)}>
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
              <span className={styles.hCell}>{row.priceText}</span>
              <span className={styles.hCell}>{row.marketCapText}</span>
              <span className={styles.hCell}>{row.holdersText}</span>
              <span className={styles.hActions}>
                <button
                  type="button"
                  className={styles.tradeBtn}
                  onClick={(e) => {
                    e.stopPropagation()
                    onView(row.token)
                  }}
                >
                  {t('portfolio.view')}
                </button>
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
