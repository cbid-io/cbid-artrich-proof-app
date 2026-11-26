/**
 * 合约 / 钱包错误解析：从 ethers v6 抛出的错误中提取最具体的可读信息，
 * 常见钱包错误归类为 code（供 i18n 友好文案），其余透传合约的具体错误
 * （自定义 error 名 / revert 原因 / shortMessage）。
 */

/** ethers v6 错误的宽松结构，仅取解析需要的字段 */
interface EthersLikeError {
  code?: string | number
  reason?: string | null
  shortMessage?: string
  message?: string
  revert?: { name?: string } | null
  info?: { error?: { code?: number; message?: string } }
}

export interface ParsedContractError {
  /** 已知钱包错误类别，对应 txError.<code> 文案；未知为 undefined */
  code?: 'rejected' | 'insufficientFunds'
  /** 从合约/钱包错误中提取到的具体信息（revert 名 / reason / shortMessage） */
  message: string
}

function asEthersError(err: unknown): EthersLikeError {
  return err && typeof err === 'object' ? (err as EthersLikeError) : {}
}

/** 从 ethers v6 错误中提取最具体的可读信息 */
export function parseContractError(err: unknown): ParsedContractError {
  const e = asEthersError(err)

  // 1. 已知钱包错误归类
  if (e.code === 'ACTION_REJECTED' || e.info?.error?.code === 4001) {
    return { code: 'rejected', message: e.shortMessage ?? e.message ?? '' }
  }
  if (e.code === 'INSUFFICIENT_FUNDS') {
    return { code: 'insufficientFunds', message: e.shortMessage ?? e.message ?? '' }
  }

  // 2. 透传具体信息：shortMessage 优先 → 自定义 error 名 → reason → 底层 message
  const message =
    e.shortMessage ||
    e.revert?.name ||
    e.reason ||
    e.info?.error?.message ||
    e.message ||
    (err != null ? String(err) : '')

  return { message }
}

/**
 * 解析并落到展示文案：已知类别走 i18n 文案，其余透传具体信息，
 * 都为空时用 fallbackKey 兜底。
 */
export function resolveContractError(
  err: unknown,
  t: (key: string) => string,
  fallbackKey: string,
): string {
  const { code, message } = parseContractError(err)
  if (code) return t(`txError.${code}`)
  return message || t(fallbackKey)
}
