/**
 * PancakeSwap V2 Factory 最小 ABI：仅取查交易对地址的只读方法。
 * getPair 返回两个代币的交易对（Pair/Pool）地址，零地址表示尚未创建。
 */
export const PANCAKE_FACTORY_ABI = [
  'function getPair(address tokenA, address tokenB) view returns (address pair)',
] as const
