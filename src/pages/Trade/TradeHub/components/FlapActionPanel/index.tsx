import { useTranslation } from 'react-i18next'
import { ConnectWallet } from '@/components/ConnectWallet'
import { DECIMAL_INPUT_MODE_PROPS, createDecimalInputChangeHandler } from '@/utils/numericInput'
import type { FlapSideView, FlapActionId } from '@/pages/Trade/TradeHub/hooks/useFlapSide'
import styles from '../../index.module.css'

interface FlapActionPanelProps {
  view: FlapSideView
  amount: string
  setAmount: (value: string) => void
  onMax: () => void
  account: string | null | undefined
  submitting: boolean
  onAction: (id: FlapActionId) => void
}

/** 募资阶段的右侧操作：认购、重试建池、退款；建池后只显示领取 */
export function FlapActionPanel({
  view,
  amount,
  setAmount,
  onMax,
  account,
  submitting,
  onAction,
}: FlapActionPanelProps) {
  const { t } = useTranslation()

  return (
    <div className={`${styles.card} ${styles.tradePanel}`}>
      <div className={styles.cardTitle}>
        <span>{view.title}</span>
      </div>
      {view.hint ? <div className={styles.flapHint}>{view.hint}</div> : null}
      {view.showAmount ? (
        <div className={styles.amountRow}>
          <span className={styles.amountLabel}>
            {t('trade.amount')}
            <span className={styles.amountUnit}>BNB</span>
          </span>
          <div className={styles.amountField}>
            <input
              className={styles.amountInput}
              value={amount}
              placeholder={view.maxPlaceholder}
              onChange={createDecimalInputChangeHandler(amount, setAmount, 18)}
              {...DECIMAL_INPUT_MODE_PROPS}
            />
            <button type="button" className={styles.maxBtn} onClick={onMax} disabled={!account}>
              {t('trade.max')}
            </button>
          </div>
        </div>
      ) : null}
      {view.rows.length > 0 ? (
        <div className={styles.estBlock}>
          {view.rows.map((row) => (
            <div key={row.label} className={styles.estRow}>
              <span>{row.label}</span>
              <span className={styles.estValue}>{row.value}</span>
            </div>
          ))}
        </div>
      ) : null}
      {account ? (
        <div className={styles.flapActions}>
          {view.primary ? (
            <button
              type="button"
              className={styles.raiseBtn}
              disabled={submitting || view.primaryDisabled}
              onClick={() => onAction(view.primary!.id)}
            >
              {submitting ? t('trade.msg.submitting') : view.primary.label}
            </button>
          ) : null}
          {view.secondary ? (
            <button
              type="button"
              className={styles.ghostBtn}
              disabled={submitting}
              onClick={() => onAction(view.secondary!.id)}
            >
              {view.secondary.label}
            </button>
          ) : null}
        </div>
      ) : (
        <ConnectWallet block />
      )}
    </div>
  )
}
