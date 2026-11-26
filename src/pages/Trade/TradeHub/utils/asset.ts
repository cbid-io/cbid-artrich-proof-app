import type { SymbolDetail } from '@/api/symbol'
import { shortenId } from '@/utils/format'
import { hueFromAddress } from '@/utils/symbolTableRow'
import { toFiniteNumber } from './format'

/** 交易页展示用资产结构（由 Symbol 详情映射） */
export interface LaunchAsset {
  id: string
  tokenId: number
  code: string
  name: string
  valuation: number
  marketCap: number
  change24h: number
  progress: number
  toDexAmount: number
  hue: number
  nftContract: string
  nftTokenId: number
  tokenAddress: string
  coverImageSrc?: string
}

/** 将 Symbol 详情映射为交易页展示结构 */
export function mapSymbolDetailToAsset(detail: SymbolDetail): LaunchAsset {
  const totalSupply = toFiniteNumber(detail.totalSupply) ?? 0
  const burned = toFiniteNumber(detail.burnAmount) ?? 0
  const circulating = Math.max(0, totalSupply - burned)
  const marketCap = toFiniteNumber(detail.marketCap) ?? 0
  const progress = toFiniteNumber(detail.graduationProgress) ?? 0
  const raised = toFiniteNumber(detail.realBnbRaised)
  const threshold = toFiniteNumber(detail.graduationThreshold)
  const change24h = toFiniteNumber(detail.change24h) ?? 0
  const toDexRemaining =
    raised != null && threshold != null ? Math.max(0, threshold - raised) : 0

  return {
    id: detail.token,
    tokenId: detail.nftTokenId ?? 0,
    code: detail.symbol || shortenId(detail.token),
    name: detail.name || detail.symbol || shortenId(detail.token),
    hue: hueFromAddress(detail.token),
    tokenAddress: detail.token,
    nftContract: detail.nftContract || '',
    nftTokenId: detail.nftTokenId ?? 0,
    coverImageSrc: detail.symbolImage,
    valuation: circulating,
    marketCap,
    change24h,
    progress,
    toDexAmount: toDexRemaining,
  }
}
