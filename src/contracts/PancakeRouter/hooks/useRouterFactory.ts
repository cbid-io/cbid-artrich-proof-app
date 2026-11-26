import { useCallback } from 'react'
import { useWallet } from '@/wallet/useWallet'
import { useAsyncCallback } from '@/hooks/useAsyncCallback'
import { getReadonlyProvider } from '@/wallet/readonlyProvider'
import { PancakeRouterContract } from '@/contracts/PancakeRouter'

/**
 * 读取 Router 对应的 V2 Factory 地址（只读，未连钱包走只读 Provider）。
 * 用于进一步查询代币的交易对（Pair）地址。
 */
export function useRouterFactory() {
  const { provider } = useWallet()

  const fn = useCallback(
    async (router: string): Promise<string> => {
      const c = new PancakeRouterContract(router, provider ?? getReadonlyProvider())
      return c.factory()
    },
    [provider],
  )

  return useAsyncCallback(fn)
}
