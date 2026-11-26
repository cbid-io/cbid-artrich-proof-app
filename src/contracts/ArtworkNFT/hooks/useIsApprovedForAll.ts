import { useCallback } from 'react'
import { useWallet } from '@/wallet/useWallet'
import { getReadonlyProvider } from '@/wallet/readonlyProvider'
import { useAsyncCallback } from '@/hooks/useAsyncCallback'
import { ArtworkNFTContract } from '@/contracts/ArtworkNFT'

/** 查询 owner 是否已把全部 NFT 授权给 operator */
export function useIsApprovedForAll() {
  const { provider } = useWallet()

  const fn = useCallback(
    async (nftAddress: string, owner: string, operator: string): Promise<boolean> => {
      return new ArtworkNFTContract(nftAddress, provider ?? getReadonlyProvider()).isApprovedForAll(owner, operator)
    },
    [provider],
  )

  return useAsyncCallback(fn)
}
