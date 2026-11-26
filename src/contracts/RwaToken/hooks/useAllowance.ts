import { useCallback } from 'react'
import { useWallet } from '@/wallet/useWallet'
import { getReadonlyProvider } from '@/wallet/readonlyProvider'
import { useAsyncCallback } from '@/hooks/useAsyncCallback'
import { RwaTokenContract } from '@/contracts/RwaToken'

/** 查询 owner 对 spender 的授权额度 */
export function useAllowance() {
  const { provider } = useWallet()

  const fn = useCallback(
    async (
      tokenAddress: string,
      owner: string,
      spender: string,
    ): Promise<bigint> => {
      const erc20 = new RwaTokenContract(tokenAddress, provider ?? getReadonlyProvider())
      return erc20.allowance(owner, spender)
    },
    [provider],
  )

  return useAsyncCallback(fn)
}
