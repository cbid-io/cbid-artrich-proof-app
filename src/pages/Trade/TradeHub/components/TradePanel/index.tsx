import { useTranslation } from 'react-i18next'
import { InputNumber } from 'antd'
import { ConnectWallet } from '@/components/ConnectWallet'
import { formatBnbFromWei, formatTokenAmount } from '@/utils/format'
import { DECIMAL_INPUT_MODE_PROPS, createDecimalInputChangeHandler } from '@/utils/numericInput'
import type { TradeSide } from '@/pages/Trade/types'
import styles from '../../index.module.css'

const SLIPPAGE_PRESETS = [0.5, 1, 3, 5]

interface TradePanelProps {
  side: TradeSide
  onSwitchSide: (side: TradeSide) => void
  amount: string
  setAmount: (value: string) => void
  maxAmount: bigint | null
  onMax: () => void
  slippage: number
  setSlippage: (value: number) => void
  est: bigint | null
  estLoading: boolean
  withSlippage: (quoted: bigint) => bigint
  account: string | null | undefined
  submitting: boolean
  onTrade: () => void
  /** 发射后反狙击冷静期内：禁止买入 */
  cooldownActive?: boolean
  /** 冷静期剩余时间文案（mm:ss / hh:mm:ss） */
  cooldownText?: string
}

/** 兑换面板：买/卖 Tab、金额输入、滑点设置、预估产出与提交按钮 */
export function TradePanel({
  side,
  onSwitchSide,
  amount,
  setAmount,
  maxAmount,
  onMax,
  slippage,
  setSlippage,
  est,
  estLoading,
  withSlippage,
  account,
  submitting,
  onTrade,
  cooldownActive = false,
  cooldownText,
}: TradePanelProps) {
  const { t } = useTranslation()
  const outUnit = side === 'buy' ? 'TOKEN' : 'BNB'
  // 冷静期只限制买入，卖出不受影响
  const buyBlocked = side === 'buy' && cooldownActive

  return (
    <div className={`${styles.card} ${styles.tradePanel}`}>
      <div className={styles.tabs}>
        <button
          className={`${styles.tab} ${side === 'buy' ? styles.tabBuy : ''}`}
          onClick={() => onSwitchSide('buy')}
        >
          {t('trade.buy')}
        </button>
        <button
          className={`${styles.tab} ${side === 'sell' ? styles.tabSell : ''}`}
          onClick={() => onSwitchSide('sell')}
        >
          {t('trade.sell')}
        </button>
      </div>

      <div className={styles.amountRow}>
        <span className={styles.amountLabel}>
          {t('trade.amount')}
          <span className={styles.amountUnit}>{side === 'buy' ? 'BNB' : 'TOKEN'}</span>
        </span>
        <div className={styles.amountField}>
          <input
            className={styles.amountInput}
            value={amount}
            placeholder={
              maxAmount != null
                ? side === 'buy'
                  ? formatBnbFromWei(maxAmount)
                  : formatTokenAmount(maxAmount, 18, 6)
                : '0.0'
            }
            onChange={createDecimalInputChangeHandler(amount, setAmount, 18)}
            {...DECIMAL_INPUT_MODE_PROPS}
          />
          <button type="button" className={styles.maxBtn} onClick={onMax} disabled={!account}>
            {t('trade.max')}
          </button>
        </div>
      </div>

      <div className={styles.slippageRow}>
        <span className={styles.amountLabel}>{t('trade.slippage')}</span>
        <div className={styles.slipPresets}>
          {SLIPPAGE_PRESETS.map((p) => (
            <button
              key={p}
              className={`${styles.slipChip} ${slippage === p ? styles.slipChipActive : ''}`}
              onClick={() => setSlippage(p)}
            >
              {p}%
            </button>
          ))}
          <InputNumber
            size="small"
            min={0.1}
            max={50}
            step={0.1}
            value={slippage}
            onChange={(v) => setSlippage(v ?? 1)}
            className={styles.slipInput}
            controls={false}
            suffix="%"
            {...DECIMAL_INPUT_MODE_PROPS}
          />
        </div>
      </div>

      <div className={styles.estBlock}>
        <div className={styles.estRow}>
          <span>{t('trade.estReceive')}</span>
          <span className={styles.estValue}>
            {estLoading
              ? '…'
              : est != null
                ? `≈ ${
                    outUnit === 'BNB'
                      ? formatBnbFromWei(withSlippage(est))
                      : formatTokenAmount(withSlippage(est), 18, 6)
                  } ${outUnit}`
                : '—'}
          </span>
        </div>
      </div>

      {account ? (
        <button
          className={side === 'buy' ? styles.buyBtn : styles.sellBtn}
          onClick={onTrade}
          disabled={submitting || buyBlocked}
          aria-busy={submitting}
        >
          {submitting ? (
            <span className={styles.btnLoading}>
              <span className={styles.btnSpinner} aria-hidden />
              {t('trade.msg.submitting')}
            </span>
          ) : buyBlocked ? (
            t('trade.msg.cooldown', { time: cooldownText })
          ) : side === 'buy' ? (
            t('trade.buy')
          ) : (
            t('trade.sell')
          )}
        </button>
      ) : (
        <ConnectWallet block />
      )}
    </div>
  )
}
