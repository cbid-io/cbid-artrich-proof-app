/** 安全地把路由里的 tokenId 字符串转成 bigint，失败返回 null */
export function toTokenId(raw: string): bigint | null {
  try {
    return BigInt(raw)
  } catch {
    return null
  }
}
