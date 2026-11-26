import type { MallGoodsDetail } from '@/api/mall'
import { formatMsTimestamp } from '@/utils/format'
import { formatEstimate, hueFromNumber, toPrice } from '@/utils/artwork'

const NFT_STATUS_SUCCESS = 2

/** 未拿到藏品详情前的占位展示视图 */
export function toEmptyArtDisplayView(nftContract: string, nftTokenId: number | null) {
  return {
    hue: 0,
    code: '',
    name: '',
    coverImageSrc: undefined as string | undefined,
    valuation: 0,
    hasValuation: false,
    tokenId: nftTokenId != null ? String(nftTokenId) : '',
    nftContract,
    nftTimeStr: '',
    onChain: false,
    categoryKey: 'category.porcelain',
    qrImageSrc: undefined as string | undefined,
  }
}

/** 藏品详情 + 当前选中的画廊图 → 页面展示视图模型 */
export function toArtDisplayView(goods: MallGoodsDetail, activeSrc?: string) {
  const valuation =
    formatEstimate(goods.estimatePriceMin, goods.estimatePriceMax) || toPrice(goods.nowPrice)
  return {
    hue: hueFromNumber(goods.number),
    code: goods.number,
    name: goods.title,
    coverImageSrc: activeSrc,
    valuation,
    hasValuation: valuation > 0,
    tokenId: goods.nftTokenId != null ? String(goods.nftTokenId) : '',
    nftContract: goods.nftContractAddress ?? '',
    nftTimeStr: formatMsTimestamp(goods.nftTime),
    onChain: goods.nftStatus === NFT_STATUS_SUCCESS,
    categoryKey: 'category.porcelain',
    qrImageSrc: undefined as string | undefined,
  }
}

export type ArtDisplayView = ReturnType<typeof toArtDisplayView>
