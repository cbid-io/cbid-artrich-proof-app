import { useEffect } from 'react'
import type { FormInstance } from 'antd'
import { useTokenName } from '@/contracts/ArtworkNFT/hooks/useTokenName'
import { isValidAddress } from '@/utils/format'
import { toTokenId } from '@/pages/Launchpad/utils/tokenId'
import type { LaunchFormValues } from '@/pages/Launchpad/types'

/** Symbol 固定取自绑定 NFT 的 tokenName（链上只读），发起后写入表单，不允许用户修改 */
export function useLaunchSymbol(
  form: FormInstance<LaunchFormValues>,
  routeNftContract: string,
  routeNftTokenId: string,
) {
  const { run: fetchTokenName } = useTokenName()

  useEffect(() => {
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
  }, [routeNftContract, routeNftTokenId, fetchTokenName, form])
}
