import { useState } from 'react'
import { App } from 'antd'
import { useTranslation } from 'react-i18next'
import { useClaim } from '@/contracts/RwaToken/hooks/useClaim'
import { useWithdrawableDividendOf } from '@/contracts/RwaToken/hooks/useWithdrawableDividendOf'
import { useTxNotify } from '@/hooks/useTxNotify'
import { formatTokenAmount } from '@/utils/format'

/** 按需领取某代币分红：点击时才懒查可领取额，>0 才弹确认并发交易 */
export function usePortfolioClaim() {
  const { t } = useTranslation()
  const { message, modal } = App.useApp()
  const { run: claim } = useClaim()
  const { run: fetchWithdrawable } = useWithdrawableDividendOf()
  const { notifyTxSuccess, notifyTxError } = useTxNotify()
  const [claimingToken, setClaimingToken] = useState<string | null>(null)

  const onClaim = async (token: string) => {
    if (!token || claimingToken != null) return
    setClaimingToken(token)
    try {
      const withdrawable = await fetchWithdrawable(token)
      if (withdrawable <= 0n) {
        message.info(t('portfolio.noDividend'))
        return
      }
      const confirmed = await new Promise<boolean>((resolve) => {
        modal.confirm({
          title: t('portfolio.claimConfirmTitle'),
          content: t('portfolio.claimConfirmContent', {
            amount: formatTokenAmount(withdrawable, 18, 6),
          }),
          onOk: () => resolve(true),
          onCancel: () => resolve(false),
        })
      })
      if (!confirmed) return
      const receipt = await claim(token)
      if (receipt?.hash) notifyTxSuccess(receipt.hash)
    } catch (err) {
      notifyTxError(err)
    } finally {
      setClaimingToken(null)
    }
  }

  return { claimingToken, onClaim }
}
