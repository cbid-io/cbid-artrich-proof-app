import { useCallback } from 'react'
import { useWallet } from '@/wallet/useWallet'
import { useAsyncCallback } from '@/hooks/useAsyncCallback'
import { getReadonlyProvider } from '@/wallet/readonlyProvider'
import { CONTRACT_ADDRESS } from '@/config'
import { RwaTradingHubContract } from '@/contracts/RwaTradingHub'

/** 预估：卖出 tokenAmount 可得到的 BNB 数量（wei，只读，未连钱包时走只读 Provider） */
export function useQuoteSell() {
  const { provider } = useWallet()

  const fn = useCallback(
    async (token: string, tokenAmount: bigint): Promise<bigint> => {
      const hub = new RwaTradingHubContract(
        CONTRACT_ADDRESS.RWA_TRADING_HUB,
        provider ?? getReadonlyProvider(),
      )
      return hub.quoteSell(token, tokenAmount)
    },
    [provider],
  )

  return useAsyncCallback(fn)
}
