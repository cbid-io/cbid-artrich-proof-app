import { useCallback } from 'react'
import { useWallet } from '@/wallet/useWallet'
import { useAsyncCallback } from '@/hooks/useAsyncCallback'
import { getReadonlyProvider } from '@/wallet/readonlyProvider'
import { CONTRACT_ADDRESS } from '@/config'
import { RwaTradingHubContract } from '@/contracts/RwaTradingHub'

/** 读取某代币的曲线现价（每代币的 BNB 价格，1e18 精度，只读） */
export function useCurveSpotPrice() {
  const { provider } = useWallet()

  const fn = useCallback(
    async (token: string): Promise<bigint> => {
      const hub = new RwaTradingHubContract(
        CONTRACT_ADDRESS.RWA_TRADING_HUB,
        provider ?? getReadonlyProvider(),
      )
      return hub.curveSpotPrice(token)
    },
    [provider],
  )

  return useAsyncCallback(fn)
}
