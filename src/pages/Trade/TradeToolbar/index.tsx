import { useTranslation } from 'react-i18next'
import { AppstoreOutlined, UnorderedListOutlined } from '@ant-design/icons'
import styles from './index.module.css'

export type TradeViewMode = 'grid' | 'table'

/** 交易列表筛选 Tab */
export type TradeFilterTab = 'hot' | 'curveNew' | 'launchedQuality'

interface TradeToolbarProps {
  filterTab: TradeFilterTab
  onFilterTabChange: (tab: TradeFilterTab) => void
  viewMode: TradeViewMode
  onViewModeChange: (mode: TradeViewMode) => void
}

const FILTER_TABS: TradeFilterTab[] = ['hot', 'curveNew', 'launchedQuality']

/** 交易列表顶部操作栏 */
export function TradeToolbar({
  filterTab,
  onFilterTabChange,
  viewMode,
  onViewModeChange,
}: TradeToolbarProps) {
  const { t } = useTranslation()

  return (
    <div className={styles.toolbar}>
      <div className={styles.filterTabs}>
        {FILTER_TABS.map((tab) => (
          <button
            key={tab}
            type="button"
            className={`${styles.filterTab} ${filterTab === tab ? styles.filterTabActive : ''}`}
            onClick={() => onFilterTabChange(tab)}
          >
            {t(`trade.toolbar.filterTab.${tab}`)}
          </button>
        ))}
      </div>

      <div className={styles.viewSwitch}>
        <button
          type="button"
          className={`${styles.viewBtn} ${viewMode === 'grid' ? styles.viewActive : ''}`}
          onClick={() => onViewModeChange('grid')}
        >
          <AppstoreOutlined />
          <span>{t('trade.toolbar.grid')}</span>
        </button>
        <button
          type="button"
          className={`${styles.viewBtn} ${viewMode === 'table' ? styles.viewActive : ''}`}
          onClick={() => onViewModeChange('table')}
        >
          <UnorderedListOutlined />
          <span>{t('trade.toolbar.table')}</span>
        </button>
      </div>
    </div>
  )
}
