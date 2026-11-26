import { useTranslation } from 'react-i18next'
import { SectionHeader } from '@/components/SectionHeader'
import styles from './index.module.css'

const SCREENER_URL = 'https://tw.tradingview.com/screener/'

/** TradingView 介绍页：说明图表能力，并链到股票筛选器外链 */
export function TradingView() {
  const { t } = useTranslation()

  return (
    <div className={styles.page}>
      <SectionHeader title={t('menu.tradingView')} sub={t('tradingView.sub')} />
      <p className={styles.desc}>
        {t('tradingView.introBefore')}
        <a
          className={styles.link}
          href={SCREENER_URL}
          target="_blank"
          rel="noopener noreferrer"
        >
          {t('tradingView.screener')}
        </a>
        {t('tradingView.introAfter')}
      </p>
    </div>
  )
}
