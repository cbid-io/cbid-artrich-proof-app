import { useCallback } from 'react'
import { useWallet } from '@/wallet/useWallet'
import { getReadonlyProvider } from '@/wallet/readonlyProvider'
import { useAsyncCallback } from '@/hooks/useAsyncCallback'
import { RwaTokenContract } from '@/contracts/RwaToken'

/** 查询某账户当前可领取的分红（BNB），默认查当前账户 */
export function useWithdrawableDividendOf() {
  const { provider, account } = useWallet()

  const fn = useCallback(
    async (tokenAddress: string, owner?: string): Promise<bigint> => {
      const target = owner ?? account
      if (!target) throw new Error('缺少查询地址')
      return new RwaTokenContract(tokenAddress, provider ?? getReadonlyProvider()).withdrawableDividendOf(target)
    },
    [provider, account],
  )

  return useAsyncCallback(fn)
}
