import type { MallGoodsDetail } from '@/api/mall'
import { formatMsTimestamp, shortenAddress } from '@/utils/format'
import { formatEstimate, hueFromNumber, toPrice } from '@/utils/artwork'

const NFT_STATUS_SUCCESS = 2

/** 将商城藏品详情映射为发射页展示用的视图模型 */
export function toArtworkView(goods: MallGoodsDetail) {
  const nftContract = goods.nftContractAddress ?? ''
  const tokenId = goods.nftTokenId != null ? String(goods.nftTokenId) : ''

  return {
    hue: hueFromNumber(goods.number),
    coverImageSrc: goods.image ?? goods.smallImage,
    name: goods.title,
    number: goods.number,
    valuation:
      formatEstimate(goods.estimatePriceMin, goods.estimatePriceMax) || toPrice(goods.nowPrice),
    era: goods.era,
    size: goods.size,
    material: goods.technique,
    onChain: goods.nftStatus === NFT_STATUS_SUCCESS,
    nftContract,
    nftContractShort: nftContract ? shortenAddress(nftContract, 6) : '—',
    tokenId: tokenId || '—',
    nftTimeStr: formatMsTimestamp(goods.nftTime) || '—',
    networkLabel: 'BNB Smart Chain',
  }
}

export type ArtworkView = ReturnType<typeof toArtworkView>
