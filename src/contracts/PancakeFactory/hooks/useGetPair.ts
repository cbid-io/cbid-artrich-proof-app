import { useCallback } from 'react'
import { useWallet } from '@/wallet/useWallet'
import { useAsyncCallback } from '@/hooks/useAsyncCallback'
import { getReadonlyProvider } from '@/wallet/readonlyProvider'
import { PancakeFactoryContract } from '@/contracts/PancakeFactory'

/**
 * 查询 tokenA / tokenB 在 V2 Factory 上的交易对地址（只读）。
 * 返回零地址表示交易对尚未创建。
 */
export function useGetPair() {
  const { provider } = useWallet()

  const fn = useCallback(
    async (factory: string, tokenA: string, tokenB: string): Promise<string> => {
      const c = new PancakeFactoryContract(factory, provider ?? getReadonlyProvider())
      return c.getPair(tokenA, tokenB)
    },
    [provider],
  )

  return useAsyncCallback(fn)
}
