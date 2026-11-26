import { JsonRpcProvider } from 'ethers'
import { DEFAULT_CHAIN } from '@/config'

let cached: JsonRpcProvider | null = null

/**
 * 只读 Provider：无需连接钱包即可读取默认链上的合约数据（如报价、曲线状态）。
 * 单例缓存，避免重复创建连接。
 */
export function getReadonlyProvider(): JsonRpcProvider {
  if (!cached) {
    cached = new JsonRpcProvider(DEFAULT_CHAIN.rpcUrls[0], DEFAULT_CHAIN.chainId)
  }
  return cached
}
