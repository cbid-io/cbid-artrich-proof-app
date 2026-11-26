import { useCallback } from 'react'
import type { TransactionReceipt } from 'ethers'
import { useWallet } from '@/wallet/useWallet'
import { useAsyncCallback } from '@/hooks/useAsyncCallback'
import { CONTRACT_ADDRESS } from '@/config'
import { RwaTradingHubContract } from '@/contracts/RwaTradingHub'

/** 卖出代币：卖出 tokenAmount，最少收到 minBnbOut（wei），返回交易回执（需先授权 hub 花费代币） */
export function useSell() {
  const { signer } = useWallet()

  const fn = useCallback(
    async (
      token: string,
      tokenAmount: bigint,
      minBnbOut?: bigint,
    ): Promise<TransactionReceipt | null> => {
      if (!signer) throw new Error('请先连接钱包')
      const hub = new RwaTradingHubContract(
        CONTRACT_ADDRESS.RWA_TRADING_HUB,
        signer,
      )
      const tx = await hub.sell(token, tokenAmount, minBnbOut)
      return tx.wait()
    },
    [signer],
  )

  return useAsyncCallback(fn)
}
