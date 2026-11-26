import { useCallback } from 'react'
import { useWallet } from '@/wallet/useWallet'
import { getReadonlyProvider } from '@/wallet/readonlyProvider'
import { useAsyncCallback } from '@/hooks/useAsyncCallback'
import { CONTRACT_ADDRESS } from '@/config'
import { RwaLaunchFactoryContract } from '@/contracts/RwaLaunchFactory'

/** 查询某钱包是否已用该 NFT 发射过代币（wallet 缺省用当前账户） */
export function useWalletNftLaunched() {
  const { provider, account } = useWallet()

  const fn = useCallback(
    async (nft: string, tokenId: bigint, wallet?: string): Promise<boolean> => {
      const target = wallet ?? account
      if (!target) throw new Error('缺少查询地址')
      const factory = new RwaLaunchFactoryContract(
        CONTRACT_ADDRESS.RWA_LAUNCH_FACTORY,
        provider ?? getReadonlyProvider(),
      )
      return factory.walletNftLaunched(target, nft, tokenId)
    },
    [provider, account],
  )

  return useAsyncCallback(fn)
}
