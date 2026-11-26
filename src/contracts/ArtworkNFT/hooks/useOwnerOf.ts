import { useCallback } from 'react'
import { useWallet } from '@/wallet/useWallet'
import { getReadonlyProvider } from '@/wallet/readonlyProvider'
import { useAsyncCallback } from '@/hooks/useAsyncCallback'
import { ArtworkNFTContract } from '@/contracts/ArtworkNFT'

/** 查询某 tokenId 的持有者地址 */
export function useOwnerOf() {
  const { provider } = useWallet()

  const fn = useCallback(
    async (nftAddress: string, tokenId: bigint): Promise<string> => {
      return new ArtworkNFTContract(nftAddress, provider ?? getReadonlyProvider()).ownerOf(tokenId)
    },
    [provider],
  )

  return useAsyncCallback(fn)
}
