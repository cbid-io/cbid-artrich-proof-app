import { useEffect, useState } from 'react'
import { queryArtworkByNft } from '@/api/graph/artworks'
import { toArtworkView, type ArtworkView } from '@/pages/Launchpad/utils/artwork'

/** 按 NFT 合约地址 + tokenId 从 subgraph 读取作品，并派生发射页展示模型 */
export function useArtworkDetail(nftContract: string, nftTokenId: string) {
  const tokenIdNum =
    nftTokenId && Number.isFinite(Number(nftTokenId)) ? Number(nftTokenId) : null
  const [loading, setLoading] = useState(false)
  const [artwork, setArtwork] = useState<ArtworkView | null>(null)

  useEffect(() => {
    if (!nftContract || tokenIdNum == null) {
      setArtwork(null)
      return
    }
    let cancelled = false
    setLoading(true)
    queryArtworkByNft(nftContract, tokenIdNum)
      .then((goods) => {
        if (!cancelled) setArtwork(goods ? toArtworkView(goods) : null)
      })
      .catch(() => {
        if (!cancelled) setArtwork(null)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [nftContract, tokenIdNum])

  return { loading, artwork }
}
