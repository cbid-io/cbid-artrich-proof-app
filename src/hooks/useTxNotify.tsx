import { useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { App } from 'antd'
import { useWallet } from '@/wallet/useWallet'
import { CHAINS, DEFAULT_CHAIN, DEFAULT_CHAIN_ID } from '@/config'
import { shortenAddress } from '@/utils/format'

/**
 * 全局交易通知 hook：合约交互完成后在右上角提示成功/失败。
 * - 成功：展示格式化后的交易哈希 + 「查看详情」跳转区块浏览器。
 * - 失败：直接透传 ethers 错误的 shortMessage（不做 i18n 包装，允许英文原文）。
 * 依赖 AntdProvider 中的 <App>（App.useApp 提供 notification 实例）。
 */
export function useTxNotify() {
  const { t } = useTranslation()
  const { notification } = App.useApp()
  const { chainId } = useWallet()

  /** 当前链的区块浏览器地址，缺省回退默认链 */
  const explorerBase =
    CHAINS[chainId ?? DEFAULT_CHAIN_ID]?.blockExplorerUrls?.[0] ??
    DEFAULT_CHAIN.blockExplorerUrls[0] ??
    ''

  /** 交易成功提示：显示哈希并可点击查看详情 */
  const notifyTxSuccess = useCallback(
    (hash: string) => {
      const txUrl = explorerBase ? `${explorerBase}/tx/${hash}` : ''
      notification.success({
        message: t('tx.success.title'),
        description: (
          <div>
            <div>
              {t('tx.hash')}: {shortenAddress(hash, 6)}
            </div>
            {txUrl ? (
              <a
                href={txUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => {
                  e.preventDefault()
                  window.open(txUrl, '_blank', 'noopener')
                }}
              >
                {t('tx.viewDetail')}
              </a>
            ) : null}
          </div>
        ),
      })
    },
    [explorerBase, notification, t],
  )

  /** 交易失败提示：透传合约/钱包错误的 shortMessage 原文 */
  const notifyTxError = useCallback(
    (err: unknown) => {
      const e = err as { shortMessage?: string; message?: string }
      const description =
        e?.shortMessage ?? e?.message ?? (err != null ? String(err) : '')
      notification.error({
        message: t('tx.error.title'),
        description,
      })
    },
    [notification, t],
  )

  return { notifyTxSuccess, notifyTxError }
}
