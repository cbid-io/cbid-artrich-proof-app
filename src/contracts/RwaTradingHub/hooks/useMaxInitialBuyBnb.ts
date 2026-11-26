import { useCallback } from 'react'
import { useWallet } from '@/wallet/useWallet'
import { useAsyncCallback } from '@/hooks/useAsyncCallback'
import { getReadonlyProvider } from '@/wallet/readonlyProvider'
import { CONTRACT_ADDRESS } from '@/config'
import { RwaTradingHubContract } from '@/contracts/RwaTradingHub'

/** 读取给定税费分配下，创建者首次买入允许投入的最大 BNB（wei，只读） */
export function useMaxInitialBuyBnb() {
  const { provider } = useWallet()

  const fn = useCallback(
    async (marketingBps: number, burnBps: number, dividendBps: number): Promise<bigint> => {
      const hub = new RwaTradingHubContract(
        CONTRACT_ADDRESS.RWA_TRADING_HUB,
        provider ?? getReadonlyProvider(),
      )
      return hub.maxInitialBuyBnb(marketingBps, burnBps, dividendBps)
    },
    [provider],
  )

  return useAsyncCallback(fn)
}
