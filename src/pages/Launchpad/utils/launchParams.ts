import { parseEther, parseUnits } from 'ethers'
import type { LaunchFormValues } from '@/pages/Launchpad/types'

/** 供应量下限：100 枚，18 位精度 */
export const SUPPLY_MIN = 100n * 10n ** 18n
/** 供应量上限：10^15 枚 */
export const SUPPLY_MAX = 10n ** 15n * 10n ** 18n
export const WEIGHT_MIN = 50
export const WEIGHT_MAX = 850
/** 买卖名义税率 = 150 bps + 三项权重 */
export const TAX_BASE_BPS = 150
export const MAX_DEADLINE_DAYS = 30
export const UINT112_MAX = (1n << 112n) - 1n

export interface ParsedLaunchConfig {
  symbol: string
  meta: string
  supply: bigint
  icoTokens: bigint
  poolTokens: bigint
  target: bigint
  deadlineDays: number
  raiseToPoolBps: number
  marketingBps: number
  burnBps: number
  dividendBps: number
  creatorSeed: bigint
}

/** 解析用户输入的代币数量。非法或超过 18 位小数时返回 null */
export function parseTokenUnits(value: string): bigint | null {
  const trimmed = value.trim()
  if (!/^\d+(\.\d{1,18})?$/.test(trimmed)) return null
  try {
    return parseUnits(trimmed, 18)
  } catch {
    return null
  }
}

/** 解析 BNB 金额为 wei */
export function parseBnb(value: string): bigint | null {
  const trimmed = value.trim()
  if (!/^\d+(\.\d{1,18})?$/.test(trimmed)) return null
  try {
    return parseEther(trimmed)
  } catch {
    return null
  }
}

/**
 * 校验表单能否编码成创建参数。
 * 返回 i18n key；通过时返回 null。
 */
export function validateLaunchForm(values: LaunchFormValues): string | null {
  if (!values.symbol.trim()) return 'launchpad.msg.symbolRequired'

  const supply = parseTokenUnits(values.supply)
  const icoTokens = parseTokenUnits(values.icoTokens)
  const poolTokens = parseTokenUnits(values.poolTokens)
  if (supply == null || supply < SUPPLY_MIN || supply > SUPPLY_MAX) {
    return 'launchpad.msg.supplyInvalid'
  }
  if (
    icoTokens == null ||
    poolTokens == null ||
    icoTokens <= 0n ||
    poolTokens <= 0n ||
    icoTokens + poolTokens > supply
  ) {
    return 'launchpad.msg.shareInvalid'
  }

  const target = parseBnb(values.target)
  if (target == null || target <= 0n) return 'launchpad.msg.targetRequired'
  const creatorSeed = parseBnb(values.creatorSeed)
  if (creatorSeed == null || creatorSeed <= 0n) return 'launchpad.msg.seedRequired'

  if (
    !Number.isInteger(values.deadlineDays) ||
    values.deadlineDays < 1 ||
    values.deadlineDays > MAX_DEADLINE_DAYS
  ) {
    return 'launchpad.msg.deadlineInvalid'
  }
  if (
    !Number.isInteger(values.raiseToPoolBps) ||
    values.raiseToPoolBps < 1 ||
    values.raiseToPoolBps > 9999
  ) {
    return 'launchpad.msg.raiseInvalid'
  }

  const weights = values.marketingBps + values.dividendBps + values.burnBps
  if (
    !Number.isInteger(weights) ||
    values.marketingBps < 0 ||
    values.dividendBps < 0 ||
    values.burnBps < 0 ||
    weights < WEIGHT_MIN ||
    weights > WEIGHT_MAX
  ) {
    return 'launchpad.msg.allocInvalid'
  }

  const poolFromRaise = (target * BigInt(values.raiseToPoolBps)) / 10_000n
  if (poolFromRaise <= 0n) return 'launchpad.msg.raiseInvalid'
  const poolQuote = creatorSeed + poolFromRaise
  if (poolQuote > UINT112_MAX || poolTokens * poolQuote < 1_002_001n) {
    return 'launchpad.msg.poolConstraint'
  }

  return null
}

/** 表单已通过校验后取出链上参数 */
export function toParsedLaunchConfig(values: LaunchFormValues): ParsedLaunchConfig {
  return {
    symbol: values.symbol.trim(),
    meta: values.meta.trim(),
    supply: parseTokenUnits(values.supply)!,
    icoTokens: parseTokenUnits(values.icoTokens)!,
    poolTokens: parseTokenUnits(values.poolTokens)!,
    target: parseBnb(values.target)!,
    deadlineDays: values.deadlineDays,
    raiseToPoolBps: values.raiseToPoolBps,
    marketingBps: values.marketingBps,
    burnBps: values.burnBps,
    dividendBps: values.dividendBps,
    creatorSeed: parseBnb(values.creatorSeed)!,
  }
}
