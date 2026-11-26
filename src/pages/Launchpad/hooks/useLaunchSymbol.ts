import { useEffect } from 'react'
import type { FormInstance } from 'antd'
import { useTokenName } from '@/contracts/ArtworkNFT/hooks/useTokenName'
import { isValidAddress } from '@/utils/format'
import { toTokenId } from '@/pages/Launchpad/utils/tokenId'
import type { LaunchFormValues } from '@/pages/Launchpad/types'

/**
 * 直接从藏品打开发射台时，Symbol 取自绑定 NFT 的 tokenName。
 * 已有代币配置或小程序模版时不覆盖。
 */
export function useLaunchSymbol(
  form: FormInstance<LaunchFormValues>,
  routeNftContract: string,
  routeNftTokenId: string,
  enabled = true,
) {
  const { run: fetchTokenName } = useTokenName()

  useEffect(() => {
    if (!enabled) return
    if (!routeNftContract || !isValidAddress(routeNftContract)) return
    const tokenId = routeNftTokenId ? toTokenId(routeNftTokenId) : null
    if (tokenId == null) return
    let cancelled = false
    fetchTokenName(routeNftContract, tokenId)
      .then((name) => {
        if (!cancelled && name) form.setFieldValue('symbol', name)
      })
      .catch(() => {
        /* 读取失败时保留空 Symbol，提交时的必填校验会拦截 */
      })
    return () => {
      cancelled = true
    }
  }, [enabled, routeNftContract, routeNftTokenId, fetchTokenName, form])
}
