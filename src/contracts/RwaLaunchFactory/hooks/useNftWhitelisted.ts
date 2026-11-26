import { useCallback } from 'react'
import { useWallet } from '@/wallet/useWallet'
import { getReadonlyProvider } from '@/wallet/readonlyProvider'
import { useAsyncCallback } from '@/hooks/useAsyncCallback'
import { CONTRACT_ADDRESS } from '@/config'
import { RwaLaunchFactoryContract } from '@/contracts/RwaLaunchFactory'

/** 查询某 NFT 合约是否在工厂白名单内 */
export function useNftWhitelisted() {
  const { provider } = useWallet()

  const fn = useCallback(
    async (nft: string): Promise<boolean> => {
      const factory = new RwaLaunchFactoryContract(
        CONTRACT_ADDRESS.RWA_LAUNCH_FACTORY,
        provider ?? getReadonlyProvider(),
      )
      return factory.nftWhitelisted(nft)
    },
    [provider],
  )

  return useAsyncCallback(fn)
}
