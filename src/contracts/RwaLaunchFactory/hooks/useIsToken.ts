import { useCallback } from 'react'
import { useWallet } from '@/wallet/useWallet'
import { getReadonlyProvider } from '@/wallet/readonlyProvider'
import { useAsyncCallback } from '@/hooks/useAsyncCallback'
import { CONTRACT_ADDRESS } from '@/config'
import { RwaLaunchFactoryContract } from '@/contracts/RwaLaunchFactory'

/** 判断某地址是否为本工厂发行的代币 */
export function useIsToken() {
  const { provider } = useWallet()

  const fn = useCallback(
    async (token: string): Promise<boolean> => {
      const factory = new RwaLaunchFactoryContract(
        CONTRACT_ADDRESS.RWA_LAUNCH_FACTORY,
        provider ?? getReadonlyProvider(),
      )
      return factory.isToken(token)
    },
    [provider],
  )

  return useAsyncCallback(fn)
}
