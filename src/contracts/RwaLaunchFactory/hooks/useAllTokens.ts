import { useCallback } from 'react'
import { useWallet } from '@/wallet/useWallet'
import { getReadonlyProvider } from '@/wallet/readonlyProvider'
import { useAsyncCallback } from '@/hooks/useAsyncCallback'
import { CONTRACT_ADDRESS } from '@/config'
import { RwaLaunchFactoryContract } from '@/contracts/RwaLaunchFactory'

/** 按序号读取工厂已发行的代币地址 */
export function useAllTokens() {
  const { provider } = useWallet()

  const fn = useCallback(
    async (index: bigint): Promise<string> => {
      const factory = new RwaLaunchFactoryContract(
        CONTRACT_ADDRESS.RWA_LAUNCH_FACTORY,
        provider ?? getReadonlyProvider(),
      )
      return factory.allTokens(index)
    },
    [provider],
  )

  return useAsyncCallback(fn)
}
