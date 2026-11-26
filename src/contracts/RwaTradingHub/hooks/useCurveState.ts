import { useCallback } from 'react'
import { useWallet } from '@/wallet/useWallet'
import { useAsyncCallback } from '@/hooks/useAsyncCallback'
import { getReadonlyProvider } from '@/wallet/readonlyProvider'
import { CONTRACT_ADDRESS } from '@/config'
import {
  RwaTradingHubContract,
  type CurveState,
} from '@/contracts/RwaTradingHub'

/** 读取某代币的 Bonding Curve 状态（储备、募集额、毕业阈值等，只读） */
export function useCurveState() {
  const { provider } = useWallet()

  const fn = useCallback(
    async (token: string): Promise<CurveState> => {
      const hub = new RwaTradingHubContract(
        CONTRACT_ADDRESS.RWA_TRADING_HUB,
        provider ?? getReadonlyProvider(),
      )
      return hub.getCurveState(token)
    },
    [provider],
  )

  return useAsyncCallback(fn)
}
