import { useCallback } from 'react'
import { useWallet } from '@/wallet/useWallet'
import { useAsyncCallback } from '@/hooks/useAsyncCallback'
import { getReadonlyProvider } from '@/wallet/readonlyProvider'
import { CONTRACT_ADDRESS } from '@/config'
import { RwaTradingHubContract } from '@/contracts/RwaTradingHub'

/** 读取反狙击（anti-snipe）持续秒数（只读） */
export function useAntiSnipeSeconds() {
  const { provider } = useWallet()

  const fn = useCallback(async (): Promise<bigint> => {
    const hub = new RwaTradingHubContract(
      CONTRACT_ADDRESS.RWA_TRADING_HUB,
      provider ?? getReadonlyProvider(),
    )
    return hub.antiSnipeSeconds()
  }, [provider])

  return useAsyncCallback(fn)
}
