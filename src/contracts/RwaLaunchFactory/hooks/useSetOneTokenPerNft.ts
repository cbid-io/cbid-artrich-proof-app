import { useCallback } from 'react'
import type { TransactionReceipt } from 'ethers'
import { useWallet } from '@/wallet/useWallet'
import { useAsyncCallback } from '@/hooks/useAsyncCallback'
import { CONTRACT_ADDRESS } from '@/config'
import { RwaLaunchFactoryContract } from '@/contracts/RwaLaunchFactory'

/** 开关「每 NFT 限发一枚代币」，返回交易回执 */
export function useSetOneTokenPerNft() {
  const { signer } = useWallet()

  const fn = useCallback(
    async (enabled: boolean): Promise<TransactionReceipt | null> => {
      if (!signer) throw new Error('请先连接钱包')
      const factory = new RwaLaunchFactoryContract(CONTRACT_ADDRESS.RWA_LAUNCH_FACTORY, signer)
      const tx = await factory.setOneTokenPerNft(enabled)
      return tx.wait()
    },
    [signer],
  )

  return useAsyncCallback(fn)
}
