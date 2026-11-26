import { useCallback } from 'react'
import { useWallet } from '@/wallet/useWallet'
import { useAsyncCallback } from '@/hooks/useAsyncCallback'
import { getReadonlyProvider } from '@/wallet/readonlyProvider'
import { CONTRACT_ADDRESS } from '@/config'
import { RwaTradingHubContract } from '@/contracts/RwaTradingHub'

/** 读取创建者反狙击期内最大买入占比（基点，只读） */
export function useMaxCreatorBuyBps() {
  const { provider } = useWallet()

  const fn = useCallback(async (): Promise<bigint> => {
    const hub = new RwaTradingHubContract(
      CONTRACT_ADDRESS.RWA_TRADING_HUB,
      provider ?? getReadonlyProvider(),
    )
    return hub.maxCreatorBuyBps()
  }, [provider])

  return useAsyncCallback(fn)
}
