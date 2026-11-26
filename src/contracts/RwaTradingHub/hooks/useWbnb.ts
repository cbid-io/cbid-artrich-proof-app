import { useCallback } from 'react'
import { useWallet } from '@/wallet/useWallet'
import { useAsyncCallback } from '@/hooks/useAsyncCallback'
import { getReadonlyProvider } from '@/wallet/readonlyProvider'
import { CONTRACT_ADDRESS } from '@/config'
import { RwaTradingHubContract } from '@/contracts/RwaTradingHub'

/** 读取 WBNB 地址（只读） */
export function useWbnb() {
  const { provider } = useWallet()

  const fn = useCallback(async (): Promise<string> => {
    const hub = new RwaTradingHubContract(
      CONTRACT_ADDRESS.RWA_TRADING_HUB,
      provider ?? getReadonlyProvider(),
    )
    return hub.wbnb()
  }, [provider])

  return useAsyncCallback(fn)
}
