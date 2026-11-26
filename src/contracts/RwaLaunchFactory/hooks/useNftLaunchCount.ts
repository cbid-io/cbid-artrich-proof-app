import { useCallback } from 'react'
import { useWallet } from '@/wallet/useWallet'
import { getReadonlyProvider } from '@/wallet/readonlyProvider'
import { useAsyncCallback } from '@/hooks/useAsyncCallback'
import { CONTRACT_ADDRESS } from '@/config'
import { RwaLaunchFactoryContract } from '@/contracts/RwaLaunchFactory'

/** 查询某 NFT tokenId 已发射的次数 */
export function useNftLaunchCount() {
  const { provider } = useWallet()

  const fn = useCallback(
    async (nft: string, tokenId: bigint): Promise<bigint> => {
      const factory = new RwaLaunchFactoryContract(
        CONTRACT_ADDRESS.RWA_LAUNCH_FACTORY,
        provider ?? getReadonlyProvider(),
      )
      return factory.nftLaunchCount(nft, tokenId)
    },
    [provider],
  )

  return useAsyncCallback(fn)
}
