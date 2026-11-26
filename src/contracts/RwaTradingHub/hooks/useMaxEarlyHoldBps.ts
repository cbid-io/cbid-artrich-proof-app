import { useCallback } from 'react'
import { useWallet } from '@/wallet/useWallet'
import { useAsyncCallback } from '@/hooks/useAsyncCallback'
import { getReadonlyProvider } from '@/wallet/readonlyProvider'
import { CONTRACT_ADDRESS } from '@/config'
import { RwaTradingHubContract } from '@/contracts/RwaTradingHub'

/** 读取反狙击期内单地址最大持仓占比（基点，只读） */
export function useMaxEarlyHoldBps() {
  const { provider } = useWallet()

  const fn = useCallback(async (): Promise<bigint> => {
    const hub = new RwaTradingHubContract(
      CONTRACT_ADDRESS.RWA_TRADING_HUB,
      provider ?? getReadonlyProvider(),
    )
    return hub.maxEarlyHoldBps()
  }, [provider])

  return useAsyncCallback(fn)
}
