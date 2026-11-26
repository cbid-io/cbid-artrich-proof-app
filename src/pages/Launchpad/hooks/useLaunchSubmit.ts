import type { FormInstance } from 'antd'
import { App } from 'antd'
import { useTranslation } from 'react-i18next'
import { useCreateToken } from '@/contracts/RwaLaunchFactory/hooks/useCreateToken'
import type { CreationParams } from '@/contracts/RwaLaunchFactory'
import { isValidAddress, parseTokenAmount } from '@/utils/format'
import { resolveContractError } from '@/utils/contractError'
import { toTokenId } from '@/pages/Launchpad/utils/tokenId'
import type { ArtworkView } from '@/pages/Launchpad/utils/artwork'
import { DEFAULT_LAUNCH_FORM_VALUES, type LaunchFormValues } from '@/pages/Launchpad/types'

interface UseLaunchSubmitOptions {
  form: FormInstance<LaunchFormValues>
  artwork: ArtworkView | null
  routeNftContract: string
  routeNftTokenId: string
  allocValid: boolean
  account: string | null | undefined
  isCorrectNetwork: boolean
  switchNetwork: () => Promise<void>
  taxRate: number
  marketing: number
  burn: number
  dividend: number
  /** 发射成功后回调（如清空路由上的 NFT 选中态） */
  onSuccess?: () => void
}

/** 校验路由/表单/钱包状态后提交发射交易；成功后清空发布信息 */
export function useLaunchSubmit({
  form,
  artwork,
  routeNftContract,
  routeNftTokenId,
  allocValid,
  account,
  isCorrectNetwork,
  switchNetwork,
  taxRate,
  marketing,
  burn,
  dividend,
  onSuccess,
}: UseLaunchSubmitOptions) {
  const { t } = useTranslation()
  const { message } = App.useApp()
  const { run: createToken, loading: launching } = useCreateToken()

  const onFinish = async (values: LaunchFormValues) => {
    if (!artwork) return message.warning(t('launchpad.msg.selectArtwork'))
    // NFT 信息严格取自路由参数（/launchpad/:nftContract/:nftId）
    if (!routeNftContract || !isValidAddress(routeNftContract) || !routeNftTokenId) {
      return message.warning(t('launchpad.msg.nftRequired'))
    }
    if (!allocValid) return message.warning(t('launchpad.msg.allocInvalid'))
    if (!account) return message.warning(t('launchpad.msg.connectFirst'))
    if (!isCorrectNetwork) {
      message.warning(t('launchpad.msg.wrongNetwork'))
      await switchNetwork()
      return
    }

    const nftTokenId = toTokenId(routeNftTokenId)
    if (nftTokenId == null) return message.warning(t('launchpad.msg.nftRequired'))

    const params: CreationParams = {
      nftContract: routeNftContract,
      nftTokenId,
      symbol: values.symbol.trim(),
      marketingWallet: values.marketingAddress.trim(),
      marketingBps: taxRate * marketing,
      burnBps: taxRate * burn,
      dividendBps: taxRate * dividend,
      minBalanceForDividends: parseTokenAmount(values.dividendMin || '0', 18),
      minTokensOut: 0n,
      twitter: values.twitter.trim(),
      website: values.website.trim(),
      telegram: values.telegram.trim(),
      debox: values.debox.trim(),
    }
    const value = parseTokenAmount(values.initialBuy || '0', 18)
    try {
      await createToken(params, value)
      message.success(t('launchpad.msg.success'))
      form.setFieldsValue({
        ...DEFAULT_LAUNCH_FORM_VALUES,
        marketingAddress: account ?? '',
      })
      onSuccess?.()
    } catch (err) {
      message.error(resolveContractError(err, t, 'launchpad.msg.txFailed'))
    }
  }

  return { onFinish, launching }
}
