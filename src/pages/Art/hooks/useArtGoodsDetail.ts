import { useEffect, useState } from 'react'
import type { MallGoodsDetail } from '@/api/mall'
import { queryArtworkByNft } from '@/api/graph/artworks'

/** 按 NFT 合约地址 + tokenId 从 subgraph 读取艺术品详情 */
export function useArtGoodsDetail(nftContract: string, nftTokenId: number | null) {
  const [loading, setLoading] = useState(false)
  const [goods, setGoods] = useState<MallGoodsDetail | null>(null)

  useEffect(() => {
    if (!nftContract || nftTokenId == null) return
    let cancelled = false
    setLoading(true)
    queryArtworkByNft(nftContract, nftTokenId)
      .then((result) => {
        if (!cancelled) setGoods(result)
      })
      .catch(() => {
        if (!cancelled) setGoods(null)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [nftContract, nftTokenId])

  return { loading, goods }
}
