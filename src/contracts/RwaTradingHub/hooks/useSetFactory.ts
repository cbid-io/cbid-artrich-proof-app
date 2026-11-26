import { useCallback } from 'react'
import type { TransactionReceipt } from 'ethers'
import { useWallet } from '@/wallet/useWallet'
import { useAsyncCallback } from '@/hooks/useAsyncCallback'
import { CONTRACT_ADDRESS } from '@/config'
import { RwaTradingHubContract } from '@/contracts/RwaTradingHub'

/** 设置工厂合约地址，返回交易回执 */
export function useSetFactory() {
  const { signer } = useWallet()

  const fn = useCallback(
    async (factory: string): Promise<TransactionReceipt | null> => {
      if (!signer) throw new Error('请先连接钱包')
      const hub = new RwaTradingHubContract(CONTRACT_ADDRESS.RWA_TRADING_HUB, signer)
      const tx = await hub.setFactory(factory)
      return tx.wait()
    },
    [signer],
  )

  return useAsyncCallback(fn)
}
