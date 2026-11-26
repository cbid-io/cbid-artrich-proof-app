import { useTranslation } from 'react-i18next'
import { OnchainPriceChart } from '@/pages/Trade/components/OnchainPriceChart'
import styles from '../../index.module.css'

/** 未建池时的募资展示。文案在数据层算好，视图只读字符串。 */
export interface RaiseBoardView {
  statusText: string
  raisedText: string
  targetText: string
  remainingText: string
  progressText: string
  progressWidth: number
}

interface CurveSectionProps {
  /** 刷新序号保留给外盘行情，交易成功后由父级递增 */
  refreshKey?: number
  /**
   * 已建池则显示交易对行情。
   * 未建池显示募资进度，不再画 Bonding Curve。
   */
  isLaunched?: boolean
  chainId: number
  poolAddress?: string | null
  poolResolving?: boolean
  raise: RaiseBoardView
}

/** 行情卡片：募资中显示募集进度，建池后显示外盘行情 */
export function CurveSection({
  isLaunched = false,
  chainId,
  poolAddress,
  poolResolving,
  raise,
}: CurveSectionProps) {
  const { t } = useTranslation()

  return (
    <div className={`${styles.card} ${styles.curveSection}`}>
      <div className={styles.cardTitle}>
        <span>{isLaunched ? t('trade.pancakeCurve') : t('trade.raise.title')}</span>
      </div>
      {isLaunched ? (
        <OnchainPriceChart
          chainId={chainId}
          poolAddress={poolAddress ?? null}
          loading={poolResolving}
        />
      ) : (
        <div className={styles.raiseBoard}>
          <div className={styles.raiseStatus}>{raise.statusText}</div>
          <div className={styles.raiseProgressRow}>
            <div className={styles.raiseTrack}>
              <div className={styles.raiseFill} style={{ width: `${raise.progressWidth}%` }} />
            </div>
            <span className={styles.raiseProgressText}>{raise.progressText}</span>
          </div>
          <div className={styles.raiseGrid}>
            <div className={styles.raiseStat}>
              <span className={styles.raiseStatLabel}>{t('trade.raise.raised')}</span>
              <span className={styles.raiseStatValue}>{raise.raisedText}</span>
            </div>
            <div className={styles.raiseStat}>
              <span className={styles.raiseStatLabel}>{t('trade.raise.target')}</span>
              <span className={styles.raiseStatValue}>{raise.targetText}</span>
            </div>
            <div className={styles.raiseStat}>
              <span className={styles.raiseStatLabel}>{t('trade.raise.remaining')}</span>
              <span className={styles.raiseStatValue}>{raise.remainingText}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
