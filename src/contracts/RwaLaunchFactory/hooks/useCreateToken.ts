import { useCallback } from 'react'
import type { TransactionReceipt } from 'ethers'
import { useWallet } from '@/wallet/useWallet'
import { useAsyncCallback } from '@/hooks/useAsyncCallback'
import { CONTRACT_ADDRESS } from '@/config'
import {
  RwaLaunchFactoryContract,
  type CreationParams,
} from '@/contracts/RwaLaunchFactory'

/** 发行一枚绑定 NFT 的 RWA 代币，value 为初始买入的 BNB（wei），返回交易回执 */
export function useCreateToken() {
  const { signer } = useWallet()

  const fn = useCallback(
    async (
      params: CreationParams,
      value?: bigint,
    ): Promise<TransactionReceipt | null> => {
      if (!signer) throw new Error('请先连接钱包')
      const factory = new RwaLaunchFactoryContract(
        CONTRACT_ADDRESS.RWA_LAUNCH_FACTORY,
        signer,
      )
      console.log(params, value)
      const tx = await factory.createToken(params, value)
      return tx.wait()
    },
    [signer],
  )

  return useAsyncCallback(fn)
}
