import { useCallback } from 'react'
import { useWallet } from '@/wallet/useWallet'
import { getReadonlyProvider } from '@/wallet/readonlyProvider'
import { useAsyncCallback } from '@/hooks/useAsyncCallback'
import { ArtworkNFTContract, type NftInfo } from '@/contracts/ArtworkNFT'

/** 读取 NFT 基础信息（name/symbol/owner/nextTokenId） */
export function useNftInfo() {
  const { provider } = useWallet()

  const fn = useCallback(
    async (nftAddress: string): Promise<NftInfo> => {
      return new ArtworkNFTContract(nftAddress, provider ?? getReadonlyProvider()).getNftInfo()
    },
    [provider],
  )

  return useAsyncCallback(fn)
}
