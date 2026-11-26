import { useCallback } from 'react'
import { useWallet } from '@/wallet/useWallet'
import { getReadonlyProvider } from '@/wallet/readonlyProvider'
import { useAsyncCallback } from '@/hooks/useAsyncCallback'
import { CONTRACT_ADDRESS } from '@/config'
import { RwaLaunchFactoryContract } from '@/contracts/RwaLaunchFactory'

/** 查询某 NFT 的指定 tokenId 是否被拉黑（禁止发行） */
export function useNftTokenBlocked() {
  const { provider } = useWallet()

  const fn = useCallback(
    async (nft: string, tokenId: bigint): Promise<boolean> => {
      const factory = new RwaLaunchFactoryContract(
        CONTRACT_ADDRESS.RWA_LAUNCH_FACTORY,
        provider ?? getReadonlyProvider(),
      )
      return factory.nftTokenBlocked(nft, tokenId)
    },
    [provider],
  )

  return useAsyncCallback(fn)
}
