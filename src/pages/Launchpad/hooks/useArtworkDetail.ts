import { useEffect, useMemo } from 'react'
import { useGoodsDetailByNft } from '@/api/mall/hooks/useGoodsDetailByNft'
import { toArtworkView } from '@/pages/Launchpad/utils/artwork'

/** 按 NFT 合约地址 + tokenId 拉取商城藏品详情，并派生页面用的展示视图模型 */
export function useArtworkDetail(nftContract: string, nftTokenId: string) {
  const { run, loading, data: goods } = useGoodsDetailByNft()
  const tokenIdNum =
    nftTokenId && Number.isFinite(Number(nftTokenId)) ? Number(nftTokenId) : null

  useEffect(() => {
    if (!nftContract || tokenIdNum == null) return
    void run({ nftContractAddress: nftContract, nftTokenId: tokenIdNum })
  }, [nftContract, tokenIdNum, run])

  const artwork = useMemo(() => (goods ? toArtworkView(goods) : null), [goods])

  return { loading, artwork }
}
