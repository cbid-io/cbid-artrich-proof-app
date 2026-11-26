import type { CSSProperties } from 'react'
import { useTranslation } from 'react-i18next'
import { WalletOutlined } from '@ant-design/icons'
import { useAppKit, useAppKitAccount } from '@reown/appkit/react'
import styles from './index.module.css'

/**
 * 钱包连接组件。
 * - 未连接：自绘按钮，文案走 i18n，点击打开 AppKit 连接弹窗（功能不变）
 * - 已连接：仍用 AppKit `<appkit-button>` 展示账户入口
 *
 * 说明：`<appkit-button label>` 在 React 下对 Lit 属性同步不可靠，未连接态不用其默认英文文案。
 */
const WALLET_THEME = {
  '--apkt-tokens-core-backgroundAccentPrimary': 'var(--lime)',
  '--apkt-tokens-core-foregroundAccentPrimary': '#070808',
  '--apkt-tokens-core-foregroundAccent010': 'var(--lime-bg)',
  '--apkt-tokens-core-borderAccentPrimary': 'var(--lime)',
  '--apkt-border-radius-5': '8px',
  '--apkt-border-radius-6': '10px',
} as CSSProperties

interface ConnectWalletProps {
  /** 块级铺满：按钮撑满容器宽度、加高，用于交易面板等提交位 */
  block?: boolean
}

export function ConnectWallet({ block = false }: ConnectWalletProps = {}) {
  const { t } = useTranslation()
  const { open } = useAppKit()
  const { isConnected } = useAppKitAccount()

  const wrapClassName = block ? `${styles.wrap} ${styles.wrapBlock}` : styles.wrap

  if (isConnected) {
    return (
      <div className={wrapClassName}>
        <appkit-button
          className={styles.button}
          balance="hide"
          size="md"
          style={WALLET_THEME}
        />
      </div>
    )
  }

  return (
    <div className={wrapClassName}>
      <button
        type="button"
        className={block ? `${styles.connectBtn} ${styles.connectBtnBlock}` : styles.connectBtn}
        onClick={() => {
          void open()
        }}
      >
        <WalletOutlined className={styles.icon} aria-hidden />
        {t('common.connectWallet')}
      </button>
    </div>
  )
}
