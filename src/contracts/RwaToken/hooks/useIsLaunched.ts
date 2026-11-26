import { useCallback } from 'react'
import { useWallet } from '@/wallet/useWallet'
import { getReadonlyProvider } from '@/wallet/readonlyProvider'
import { useAsyncCallback } from '@/hooks/useAsyncCallback'
import { RwaTokenContract } from '@/contracts/RwaToken'

/** 查询代币是否已发射（绑定交易对） */
export function useIsLaunched() {
  const { provider } = useWallet()

  const fn = useCallback(
    async (tokenAddress: string): Promise<boolean> => {
      return new RwaTokenContract(tokenAddress, provider ?? getReadonlyProvider()).isLaunched()
    },
    [provider],
  )

  return useAsyncCallback(fn)
}
