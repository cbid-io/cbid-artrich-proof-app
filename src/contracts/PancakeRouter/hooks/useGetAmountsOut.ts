import { useCallback } from 'react'
import { useWallet } from '@/wallet/useWallet'
import { useAsyncCallback } from '@/hooks/useAsyncCallback'
import { getReadonlyProvider } from '@/wallet/readonlyProvider'
import { PancakeRouterContract } from '@/contracts/PancakeRouter'

/**
 * DEX 报价：沿 path 兑换 amountIn 得到的最终产出（只读，未连钱包走只读 Provider）。
 * 买入 path 传 [WBNB, token]，卖出 path 传 [token, WBNB]。
 */
export function useGetAmountsOut() {
  const { provider } = useWallet()

  const fn = useCallback(
    async (router: string, amountIn: bigint, path: string[]): Promise<bigint> => {
      const c = new PancakeRouterContract(
        router,
        provider ?? getReadonlyProvider(),
      )
      const amounts = await c.getAmountsOut(amountIn, path)
      return amounts[amounts.length - 1]
    },
    [provider],
  )

  return useAsyncCallback(fn)
}
