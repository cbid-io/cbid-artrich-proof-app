import { useCallback } from 'react'
import type { TransactionReceipt } from 'ethers'
import { useWallet } from '@/wallet/useWallet'
import { useAsyncCallback } from '@/hooks/useAsyncCallback'
import { CONTRACT_ADDRESS } from '@/config'
import { RwaLaunchFactoryContract } from '@/contracts/RwaLaunchFactory'

/** 设置某 NFT 指定 tokenId 的拉黑状态（禁止/恢复发行），返回交易回执 */
export function useSetNftTokenBlocked() {
  const { signer } = useWallet()

  const fn = useCallback(
    async (
      nft: string,
      tokenId: bigint,
      blocked: boolean,
    ): Promise<TransactionReceipt | null> => {
      if (!signer) throw new Error('请先连接钱包')
      const factory = new RwaLaunchFactoryContract(
        CONTRACT_ADDRESS.RWA_LAUNCH_FACTORY,
        signer,
      )
      const tx = await factory.setNftTokenBlocked(nft, tokenId, blocked)
      return tx.wait()
    },
    [signer],
  )

  return useAsyncCallback(fn)
}
