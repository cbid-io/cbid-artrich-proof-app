import { useCallback } from 'react'
import { useWallet } from '@/wallet/useWallet'
import { getReadonlyProvider } from '@/wallet/readonlyProvider'
import { useAsyncCallback } from '@/hooks/useAsyncCallback'
import { ArtworkNFTContract } from '@/contracts/ArtworkNFT'

/** 查询某 tokenId 的代币名称（用作发射代币的 Symbol） */
export function useTokenName() {
  const { provider } = useWallet()

  const fn = useCallback(
    async (nftAddress: string, tokenId: bigint): Promise<string> => {
      return new ArtworkNFTContract(nftAddress, provider ?? getReadonlyProvider()).tokenName(tokenId)
    },
    [provider],
  )

  return useAsyncCallback(fn)
}
