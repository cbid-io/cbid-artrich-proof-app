import { useCallback } from 'react'
import { useWallet } from '@/wallet/useWallet'
import { getReadonlyProvider } from '@/wallet/readonlyProvider'
import { useAsyncCallback } from '@/hooks/useAsyncCallback'
import { CONTRACT_ADDRESS } from '@/config'
import {
  RwaLaunchFactoryContract,
  type FactoryConfig,
} from '@/contracts/RwaLaunchFactory'

/** 一次性读取工厂配置与税费常量（开关 + 各类 bps） */
export function useFactoryConfig() {
  const { provider } = useWallet()

  const fn = useCallback(async (): Promise<FactoryConfig> => {
    const factory = new RwaLaunchFactoryContract(
      CONTRACT_ADDRESS.RWA_LAUNCH_FACTORY,
      provider ?? getReadonlyProvider(),
    )
    return factory.getFactoryConfig()
  }, [provider])

  return useAsyncCallback(fn)
}
