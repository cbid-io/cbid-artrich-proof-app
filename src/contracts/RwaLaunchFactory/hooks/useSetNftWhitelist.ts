import { useCallback } from 'react'
import type { TransactionReceipt } from 'ethers'
import { useWallet } from '@/wallet/useWallet'
import { useAsyncCallback } from '@/hooks/useAsyncCallback'
import { CONTRACT_ADDRESS } from '@/config'
import { RwaLaunchFactoryContract } from '@/contracts/RwaLaunchFactory'

/** 设置某 NFT 合约的白名单状态，返回交易回执 */
export function useSetNftWhitelist() {
  const { signer } = useWallet()

  const fn = useCallback(
    async (nft: string, allowed: boolean): Promise<TransactionReceipt | null> => {
      if (!signer) throw new Error('请先连接钱包')
      const factory = new RwaLaunchFactoryContract(CONTRACT_ADDRESS.RWA_LAUNCH_FACTORY, signer)
      const tx = await factory.setNftWhitelist(nft, allowed)
      return tx.wait()
    },
    [signer],
  )

  return useAsyncCallback(fn)
}
