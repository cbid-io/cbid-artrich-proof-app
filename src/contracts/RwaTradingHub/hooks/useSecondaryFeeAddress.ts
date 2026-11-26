import { useCallback } from 'react'
import { useWallet } from '@/wallet/useWallet'
import { useAsyncCallback } from '@/hooks/useAsyncCallback'
import { getReadonlyProvider } from '@/wallet/readonlyProvider'
import { CONTRACT_ADDRESS } from '@/config'
import { RwaTradingHubContract } from '@/contracts/RwaTradingHub'

/** 读取二级市场手续费收款地址（只读） */
export function useSecondaryFeeAddress() {
  const { provider } = useWallet()

  const fn = useCallback(async (): Promise<string> => {
    const hub = new RwaTradingHubContract(
      CONTRACT_ADDRESS.RWA_TRADING_HUB,
      provider ?? getReadonlyProvider(),
    )
    return hub.secondaryFeeAddress()
  }, [provider])

  return useAsyncCallback(fn)
}
