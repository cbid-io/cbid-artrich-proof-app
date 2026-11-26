import type { SymbolItem } from '@/api/symbol'
import { formatAgeFromCreateTime, shortenAddress } from '@/utils/format'
import {
  SYMBOL_MARKET_CURVE,
  displayCreatorAddress,
  displaySymbolName,
  formatAmountBnb,
  formatGraduationProgress,
  formatTotalDividendsBnbCompact,
  hueFromAddress,
  toChangePercentView,
  BNB_UNIT,
  SYMBOL_TABLE_DASH,
} from '@/utils/symbolTableRow'

const PLACEHOLDER = '-'

/** 交易/首页 Grid 卡片展示数据（数据就绪后预处理） */
export function toSymbolGridCoin(item: SymbolItem, graduatedLabel: string) {
  const isCurve = item.marketType === SYMBOL_MARKET_CURVE
  const change24h = toChangePercentView(item.change24h)
  const progress = isCurve ? formatGraduationProgress(item.graduationProgress) : null
  const bonusAmountText = formatTotalDividendsBnbCompact(
    item.totalDividendsDistributed,
    item.pendingUndistributedDividends,
  )
  return {
    id: item.token,
    nameText: displaySymbolName(item),
    hue: hueFromAddress(item.token),
    coverImageSrc: item.symbolImage,
    creator: displayCreatorAddress(item.creator),
    token: item.token ? shortenAddress(item.token) : PLACEHOLDER,
    age: formatAgeFromCreateTime(item.createTime),
    isLive: false,
    isCurve,
    progress,
    /** 圆环周长 2πr，r=14 → ≈87.96 */
    progressDash: progress ? (progress.width / 100) * 87.96 : 0,
    progressRingText: progress ? progress.width.toFixed(2) : '',
    graduatedText: isCurve ? null : graduatedLabel,
    marketCapText: formatAmountBnb(item.marketCap),
    bonusAmountText,
    bonusUnitText: bonusAmountText === SYMBOL_TABLE_DASH ? '' : BNB_UNIT,
    bonusLineText:
      bonusAmountText === SYMBOL_TABLE_DASH ? bonusAmountText : `${bonusAmountText} ${BNB_UNIT}`,
    change24hText: change24h.text,
    change24hTone: change24h.tone,
  }
}

export type SymbolGridCoin = ReturnType<typeof toSymbolGridCoin>
