import { useCallback } from 'react'
import { useWallet } from '@/wallet/useWallet'
import { getReadonlyProvider } from '@/wallet/readonlyProvider'
import { useAsyncCallback } from '@/hooks/useAsyncCallback'
import { ArtworkNFTContract } from '@/contracts/ArtworkNFT'

/** 查询某 tokenId 的元数据 URI */
export function useTokenURI() {
  const { provider } = useWallet()

  const fn = useCallback(
    async (nftAddress: string, tokenId: bigint): Promise<string> => {
      return new ArtworkNFTContract(nftAddress, provider ?? getReadonlyProvider()).tokenURI(tokenId)
    },
    [provider],
  )

  return useAsyncCallback(fn)
}
