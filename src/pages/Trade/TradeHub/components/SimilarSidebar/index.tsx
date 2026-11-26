import { useTranslation } from 'react-i18next'
import { Avatar } from 'antd'
import { UserOutlined } from '@ant-design/icons'
import { AssetCover } from '@/components/AssetCover'
import type { SymbolSimilarRow } from '@/utils/symbolSimilarRow'
import styles from '../../index.module.css'

interface SimilarSidebarProps {
  items: SymbolSimilarRow[]
  onSelect: (token: string) => void
}

/** 相似代币侧栏 */
export function SimilarSidebar({ items, onSelect }: SimilarSidebarProps) {
  const { t } = useTranslation()

  return (
    <div className={`${styles.card} ${styles.similarSection}`}>
      <div className={styles.cardTitle}>{t('trade.detail.similarCoins')}</div>
      <div className={styles.similarList}>
        {items.map((item) => (
          <button
            key={item.token}
            type="button"
            className={styles.similarRow}
            onClick={() => onSelect(item.token)}
          >
            <AssetCover
              hue={item.hue}
              coverImageSrc={item.coverImageSrc}
              showMaMark={false}
              className={styles.similarCover}
            />
            <div className={styles.similarMain}>
              <div className={styles.similarName}>{item.nameText}</div>
              <div className={styles.similarCreatorRow}>
                <Avatar className={styles.similarCreatorAvatar} size={16} icon={<UserOutlined />} />
                <span className={styles.similarCreator}>{item.creatorText}</span>
              </div>
            </div>
            <div className={styles.similarRight}>
              <div className={styles.similarMc}>{item.marketCapText}</div>
              <div className={styles.similarTime}>{item.timeText}</div>
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}
