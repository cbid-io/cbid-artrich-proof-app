import { useEffect } from 'react'
import { useGoodsDetailByNft } from '@/api/mall/hooks/useGoodsDetailByNft'

/** 按 NFT 合约地址 + tokenId 拉取商城藏品详情（艺术品详情页） */
export function useArtGoodsDetail(nftContract: string, nftTokenId: number | null) {
  const { run, loading, data: goods } = useGoodsDetailByNft()

  useEffect(() => {
    if (!nftContract || nftTokenId == null) return
    void run({ nftContractAddress: nftContract, nftTokenId })
  }, [nftContract, nftTokenId, run])

  return { loading, goods }
}
