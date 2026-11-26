import { useCallback } from 'react'
import { useWallet } from '@/wallet/useWallet'
import { useAsyncCallback } from '@/hooks/useAsyncCallback'
import { getReadonlyProvider } from '@/wallet/readonlyProvider'
import { CONTRACT_ADDRESS } from '@/config'
import { RwaTradingHubContract } from '@/contracts/RwaTradingHub'

/** 预估：投入 bnbIn（wei）可买到的代币数量（只读，未连钱包时走只读 Provider） */
export function useQuoteBuy() {
  const { provider } = useWallet()

  const fn = useCallback(
    async (token: string, bnbIn: bigint): Promise<bigint> => {
      const hub = new RwaTradingHubContract(
        CONTRACT_ADDRESS.RWA_TRADING_HUB,
        provider ?? getReadonlyProvider(),
      )
      return hub.quoteBuy(token, bnbIn)
    },
    [provider],
  )

  return useAsyncCallback(fn)
}
