import { useCallback } from 'react'
import type { TransactionReceipt } from 'ethers'
import { useWallet } from '@/wallet/useWallet'
import { useAsyncCallback } from '@/hooks/useAsyncCallback'
import { CONTRACT_ADDRESS } from '@/config'
import { RwaTradingHubContract } from '@/contracts/RwaTradingHub'

/** 首次买入：为 recipient 投入 bnbIn（wei）买入，最少收到 minTokensOut 个代币，返回交易回执 */
export function useInitialBuy() {
  const { signer } = useWallet()

  const fn = useCallback(
    async (
      token: string,
      recipient: string,
      bnbIn: bigint,
      minTokensOut?: bigint,
    ): Promise<TransactionReceipt | null> => {
      if (!signer) throw new Error('请先连接钱包')
      const hub = new RwaTradingHubContract(
        CONTRACT_ADDRESS.RWA_TRADING_HUB,
        signer,
      )
      const tx = await hub.initialBuy(token, recipient, bnbIn, minTokensOut)
      return tx.wait()
    },
    [signer],
  )

  return useAsyncCallback(fn)
}
