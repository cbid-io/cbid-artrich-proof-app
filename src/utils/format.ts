import { formatUnits, parseUnits, isAddress } from 'ethers'

/**
 * 格式化通用方法
 */

/** 校验是否为有效的 EOA 地址（格式 + 校验和），如 0x + 40 位十六进制 */
export function isValidAddress(address?: string): boolean {
  return !!address && isAddress(address.trim())
}

/** 大小写无关地比较两个地址/账户是否相同 */
export function sameAddress(a?: string | null, b?: string | null): boolean {
  return !!a && !!b && a.toLowerCase() === b.toLowerCase()
}

/** 缩略显示钱包地址，如 0x1234...abcd */
export function shortenAddress(address?: string, chars = 4): string {
  if (!address) return ''
  if (address.length < 2 + chars * 2) return address
  return `${address.slice(0, 2 + chars)}...${address.slice(-chars)}`
}

/** 将链上最小单位数值格式化为可读字符串 */
export function formatTokenAmount(
  amount: bigint | string,
  decimals = 18,
  fixed = 4,
): string {
  const value = formatUnits(amount, decimals)
  const num = Number(value)
  if (!Number.isFinite(num)) return value
  return num.toLocaleString('en-US', { maximumFractionDigits: fixed })
}

/** 将可读数值转换为链上最小单位 */
export function parseTokenAmount(amount: string | number, decimals = 18): bigint {
  return parseUnits(String(amount), decimals)
}

/** 格式化为带千分位的美元字符串，如 $1,120,000 */
export function formatUsd(value: number, fixed = 0): string {
  return `$${value.toLocaleString('en-US', {
    minimumFractionDigits: fixed,
    maximumFractionDigits: fixed,
  })}`
}

/** 格式化为带千分位的港币字符串，如 HK$1,120,000 */
export function formatHkd(value: number, fixed = 0): string {
  return `HK$${value.toLocaleString('en-US', {
    minimumFractionDigits: fixed,
    maximumFractionDigits: fixed,
  })}`
}

/**
 * 将毫秒时间戳格式化为本地日期时间字符串。
 * nftTime 等字段为毫秒（不要再 *1000）。
 */
export function formatMsTimestamp(
  ms?: number | null,
  options?: Intl.DateTimeFormatOptions,
): string {
  if (ms == null || !Number.isFinite(ms) || ms <= 0) return ''
  return new Date(ms).toLocaleString(undefined, options)
}

/** 格式化为带正负号的百分比，如 +8.23% */
export function formatPercent(value: number, fixed = 2): string {
  const sign = value > 0 ? '+' : ''
  return `${sign}${value.toFixed(fixed)}%`
}

/** 千分位数字 */
export function formatNumber(value: number, fixed = 0): string {
  return value.toLocaleString('en-US', {
    minimumFractionDigits: fixed,
    maximumFractionDigits: fixed,
  })
}

/**
 * 将秒级创建时间戳格式化为相对时长：分钟 M / 小时 H / 天 D / 月 Mo。
 * 如 12M、3H、5D、2Mo；无效时间返回 `-`。
 */
export function formatAgeFromCreateTime(createTime?: number | null): string {
  if (createTime == null || !Number.isFinite(createTime) || createTime <= 0) return '-'
  const seconds = Math.max(0, Math.floor(Date.now() / 1000) - createTime)
  if (seconds < 3600) return `${Math.max(1, Math.floor(seconds / 60))}M`
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}H`
  if (seconds < 86400 * 30) return `${Math.floor(seconds / 86400)}D`
  return `${Math.max(1, Math.floor(seconds / (86400 * 30)))}Mo`
}

/**
 * @deprecated 全站为 BNB 币本位，金额请用 `@/utils/symbolTableRow` 的 `formatAmountBnb`。
 * 紧凑美元格式，如 $4.08K、$763K、$1.25M（仅遗留 mock/演示页可临时使用）。
 */
export function formatCompactUsd(value: number): string {
  const abs = Math.abs(value)
  if (abs >= 1_000_000) return `$${(value / 1_000_000).toFixed(2)}M`
  if (abs >= 1_000) return `$${(value / 1_000).toFixed(2)}K`
  return `$${value.toFixed(2)}`
}

/** 格式化为 tokenId 展示字符串，如 1、2 */
export function formatTokenId(tokenId: number): string {
  return String(tokenId)
}

/** 缩略合约 / 创建者标识，如 HXhHQT */
export function shortenId(value: string, len = 6): string {
  const clean = value.replace(/^0x/i, '')
  if (clean.length <= len) return clean
  return clean.slice(0, len)
}

const SUBSCRIPT_DIGITS = '₀₁₂₃₄₅₆₇₈₉'

/** 小数点后前导零达到该数（即 abs < 0.0001）时改用下标零写法 */
const BNB_SUBSCRIPT_LEADING_ZEROS = 4

/** 普通展示时小数点后最多保留位数 / 下标写法有效数字位数 */
const BNB_DISPLAY_DIGITS = 4

function toSubscriptDigits(n: number): string {
  return String(n)
    .split('')
    .map((d) => SUBSCRIPT_DIGITS[Number(d)] ?? d)
    .join('')
}

/**
 * BNB 数量统一展示：
 * - abs &lt; 0.0001 → 下标零写法，如 0.0000000192 → 0.0₇192（有效数字最多 4 位）
 * - 否则最多保留小数点后 4 位，去掉尾随 0
 * 优先按字符串解析，避免 Number 精度丢失；截取不四舍五入。
 */
export function formatSubscriptPrice(
  value?: number | string | null,
  significantDigits = BNB_DISPLAY_DIGITS,
): string {
  if (value == null || value === '') return '-'

  let raw = String(value).trim()
  if (!raw) return '-'

  const neg = raw.startsWith('-')
  if (neg) raw = raw.slice(1)

  // 科学计数转定点字符串（仅兜底；后端 BigDecimal 一般已是十进制）
  if (/[eE]/.test(raw)) {
    const n = Number(neg ? `-${raw}` : raw)
    if (!Number.isFinite(n)) return '-'
    if (n === 0) return '0'
    raw = Math.abs(n).toFixed(18)
  }

  if (!/^\d+(\.\d+)?$/.test(raw)) {
    const n = Number(neg ? `-${raw}` : raw)
    if (!Number.isFinite(n)) return '-'
    if (n === 0) return '0'
    raw = Math.abs(n).toFixed(18)
  }

  const [intPart, fracRaw = ''] = raw.split('.')
  const intNorm = intPart.replace(/^0+(?=\d)/, '') || '0'

  // ≥1：最多小数点后 4 位，去掉尾随 0
  if (intNorm !== '0') {
    const frac = fracRaw.slice(0, BNB_DISPLAY_DIGITS).replace(/0+$/, '')
    const body = frac ? `${intNorm}.${frac}` : intNorm
    return `${neg ? '-' : ''}${body}`
  }

  let leading = 0
  while (leading < fracRaw.length && fracRaw[leading] === '0') leading += 1

  // abs ≥ 0.0001：普通展示，最多小数点后 4 位
  if (leading < BNB_SUBSCRIPT_LEADING_ZEROS) {
    const frac = fracRaw.slice(0, BNB_DISPLAY_DIGITS).replace(/0+$/, '')
    if (!frac) return '0'
    return `${neg ? '-' : ''}0.${frac}`
  }

  // abs < 0.0001：下标零 + 有效数字（最多 4 位），不四舍五入
  const significant = fracRaw.slice(leading).replace(/0+$/, '')
  if (!significant) return '0'
  const digits = significant.slice(0, Math.max(1, significantDigits))
  return `${neg ? '-' : ''}0.0${toSubscriptDigits(leading)}${digits}`
}

/** 将 wei 格式化为 BNB 展示（走统一下标零规则） */
export function formatBnbFromWei(amount: bigint | string, decimals = 18): string {
  return formatSubscriptPrice(formatUnits(amount, decimals))
}

/**
 * K 线图表专用价格展示（Y 轴 / OHLC 行情条）：
 * - 常规价最多 4 位小数，紧凑可读
 * - 极小数（abs &lt; 0.0001）用下标零写法，如 0.0₇192
 */
export function formatChartPrice(value?: number | string | null): string {
  return formatSubscriptPrice(value)
}
