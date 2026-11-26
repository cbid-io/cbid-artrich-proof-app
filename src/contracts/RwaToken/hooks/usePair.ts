import { useCallback } from 'react'
import { useWallet } from '@/wallet/useWallet'
import { getReadonlyProvider } from '@/wallet/readonlyProvider'
import { useAsyncCallback } from '@/hooks/useAsyncCallback'
import { RwaTokenContract } from '@/contracts/RwaToken'

/** 查询代币绑定的交易对地址 */
export function usePair() {
  const { provider } = useWallet()

  const fn = useCallback(
    async (tokenAddress: string): Promise<string> => {
      return new RwaTokenContract(tokenAddress, provider ?? getReadonlyProvider()).pair()
    },
    [provider],
  )

  return useAsyncCallback(fn)
}
