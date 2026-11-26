import { useCallback } from 'react'
import { useWallet } from '@/wallet/useWallet'
import { getReadonlyProvider } from '@/wallet/readonlyProvider'
import { useAsyncCallback } from '@/hooks/useAsyncCallback'
import { RwaTokenContract } from '@/contracts/RwaToken'

/** 查询某地址的代币余额 */
export function useBalanceOf() {
  const { provider, account } = useWallet()

  const fn = useCallback(
    async (tokenAddress: string, owner?: string): Promise<bigint> => {
      const target = owner ?? account
      if (!target) throw new Error('缺少查询地址')
      const erc20 = new RwaTokenContract(tokenAddress, provider ?? getReadonlyProvider())
      return erc20.balanceOf(target)
    },
    [provider, account],
  )

  return useAsyncCallback(fn)
}
