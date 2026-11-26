import type { FormInstance } from 'antd'
import { App } from 'antd'
import { useTranslation } from 'react-i18next'
import { useCreateLauncher } from '@/contracts/FlapPortal/hooks/useCreateLauncher'
import { LaunchPrecheckError } from '@/contracts/FlapPortal/createLauncher'
import { isValidAddress } from '@/utils/format'
import { resolveContractError } from '@/utils/contractError'
import { toTokenId } from '@/pages/Launchpad/utils/tokenId'
import {
  toParsedLaunchConfig,
  validateLaunchForm,
} from '@/pages/Launchpad/utils/launchParams'
import type { ArtworkView } from '@/pages/Launchpad/utils/artwork'
import { DEFAULT_LAUNCH_FORM_VALUES, type LaunchFormValues } from '@/pages/Launchpad/types'

interface UseLaunchSubmitOptions {
  form: FormInstance<LaunchFormValues>
  artwork: ArtworkView | null
  routeNftContract: string
  routeNftTokenId: string
  account: string | null | undefined
  isCorrectNetwork: boolean
  switchNetwork: () => Promise<void>
  /** 创建成功后回调（如清空路由上的 NFT 选中态） */
  onSuccess?: () => void
}

/** 校验作品与表单后，通过 Portal 创建一轮募资 */
export function useLaunchSubmit({
  form,
  artwork,
  routeNftContract,
  routeNftTokenId,
  account,
  isCorrectNetwork,
  switchNetwork,
  onSuccess,
}: UseLaunchSubmitOptions) {
  const { t } = useTranslation()
  const { message } = App.useApp()
  const { run: createRound, loading: launching } = useCreateLauncher()

  const onFinish = async (values: LaunchFormValues) => {
    if (!artwork) return message.warning(t('launchpad.msg.selectArtwork'))
    if (!routeNftContract || !isValidAddress(routeNftContract) || !routeNftTokenId) {
      return message.warning(t('launchpad.msg.nftRequired'))
    }
    const invalid = validateLaunchForm(values)
    if (invalid) return message.warning(t(invalid))
    if (!account) return message.warning(t('launchpad.msg.connectFirst'))
    if (!isCorrectNetwork) {
      message.warning(t('launchpad.msg.wrongNetwork'))
      await switchNetwork()
      return
    }

    const nftTokenId = toTokenId(routeNftTokenId)
    if (nftTokenId == null) return message.warning(t('launchpad.msg.nftRequired'))

    try {
      await createRound(routeNftContract, nftTokenId, toParsedLaunchConfig(values))
      message.success(t('launchpad.msg.success'))
      form.setFieldsValue(DEFAULT_LAUNCH_FORM_VALUES)
      onSuccess?.()
    } catch (err) {
      if (err instanceof LaunchPrecheckError) {
        message.error(t(err.i18nKey))
        return
      }
      message.error(resolveContractError(err, t, 'launchpad.msg.txFailed'))
    }
  }

  return { onFinish, launching }
}
