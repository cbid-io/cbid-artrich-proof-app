import { useCallback } from 'react'
import { useWallet } from '@/wallet/useWallet'
import { getReadonlyProvider } from '@/wallet/readonlyProvider'
import { useAsyncCallback } from '@/hooks/useAsyncCallback'
import { CONTRACT_ADDRESS } from '@/config'
import { RwaLaunchFactoryContract } from '@/contracts/RwaLaunchFactory'

/** 查询工厂已发行代币总数 */
export function useAllTokensLength() {
  const { provider } = useWallet()

  const fn = useCallback(async (): Promise<bigint> => {
    const factory = new RwaLaunchFactoryContract(
      CONTRACT_ADDRESS.RWA_LAUNCH_FACTORY,
      provider ?? getReadonlyProvider(),
    )
    return factory.allTokensLength()
  }, [provider])

  return useAsyncCallback(fn)
}
