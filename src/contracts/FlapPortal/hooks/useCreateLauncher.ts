import { useCallback } from 'react'
import { useWallet } from '@/wallet/useWallet'
import { useAsyncCallback } from '@/hooks/useAsyncCallback'
import type { ParsedLaunchConfig } from '@/pages/Launchpad/utils/launchParams'
import { createLauncher } from '@/contracts/FlapPortal/createLauncher'

/** 钱包签名创建一轮 Flap 募资，返回 Launcher 地址 */
export function useCreateLauncher() {
  const { signer } = useWallet()

  const fn = useCallback(
    async (nftContract: string, nftTokenId: bigint, config: ParsedLaunchConfig) => {
      if (!signer) throw new Error('请先连接钱包')
      return createLauncher(signer, nftContract, nftTokenId, config)
    },
    [signer],
  )

  return useAsyncCallback(fn)
}
