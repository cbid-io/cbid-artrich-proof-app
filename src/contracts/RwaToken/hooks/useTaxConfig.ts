import { useCallback } from 'react'
import { useWallet } from '@/wallet/useWallet'
import { getReadonlyProvider } from '@/wallet/readonlyProvider'
import { useAsyncCallback } from '@/hooks/useAsyncCallback'
import { RwaTokenContract, type TaxConfig } from '@/contracts/RwaToken'

/** 一次性读取代币税费配置（营销/销毁/分红拆分 + 合计） */
export function useTaxConfig() {
  const { provider } = useWallet()

  const fn = useCallback(
    async (tokenAddress: string): Promise<TaxConfig> => {
      return new RwaTokenContract(tokenAddress, provider ?? getReadonlyProvider()).getTaxConfig()
    },
    [provider],
  )

  return useAsyncCallback(fn)
}
