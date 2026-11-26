import { useCallback } from 'react'
import type { TransactionReceipt } from 'ethers'
import { useWallet } from '@/wallet/useWallet'
import { useAsyncCallback } from '@/hooks/useAsyncCallback'
import { CONTRACT_ADDRESS } from '@/config'
import { RwaLaunchFactoryContract } from '@/contracts/RwaLaunchFactory'

/** 转移 RwaLaunchFactory 合约 owner，返回交易回执 */
export function useTransferOwnership() {
  const { signer } = useWallet()

  const fn = useCallback(
    async (newOwner: string): Promise<TransactionReceipt | null> => {
      if (!signer) throw new Error('请先连接钱包')
      const factory = new RwaLaunchFactoryContract(CONTRACT_ADDRESS.RWA_LAUNCH_FACTORY, signer)
      const tx = await factory.transferOwnership(newOwner)
      return tx.wait()
    },
    [signer],
  )

  return useAsyncCallback(fn)
}
