import { useCallback } from 'react'
import { useWallet } from '@/wallet/useWallet'
import { useAsyncCallback } from '@/hooks/useAsyncCallback'
import { getReadonlyProvider } from '@/wallet/readonlyProvider'
import { CONTRACT_ADDRESS } from '@/config'
import {
  RwaTradingHubContract,
  type TradingFees,
} from '@/contracts/RwaTradingHub'

/** 读取交易税费（平台税 / 二级税 / 基点分母，只读） */
export function useTradingFees() {
  const { provider } = useWallet()

  const fn = useCallback(async (): Promise<TradingFees> => {
    const hub = new RwaTradingHubContract(
      CONTRACT_ADDRESS.RWA_TRADING_HUB,
      provider ?? getReadonlyProvider(),
    )
    return hub.getFees()
  }, [provider])

  return useAsyncCallback(fn)
}
