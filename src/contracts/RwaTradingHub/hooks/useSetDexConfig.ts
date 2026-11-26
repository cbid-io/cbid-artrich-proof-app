import { useCallback } from 'react'
import type { TransactionReceipt } from 'ethers'
import { useWallet } from '@/wallet/useWallet'
import { useAsyncCallback } from '@/hooks/useAsyncCallback'
import { CONTRACT_ADDRESS } from '@/config'
import { RwaTradingHubContract } from '@/contracts/RwaTradingHub'

/** 设置毕业迁移用的 DEX 配置（V2 Router / WBNB 地址），返回交易回执 */
export function useSetDexConfig() {
  const { signer } = useWallet()

  const fn = useCallback(
    async (v2Router: string, wbnb: string): Promise<TransactionReceipt | null> => {
      if (!signer) throw new Error('请先连接钱包')
      const hub = new RwaTradingHubContract(CONTRACT_ADDRESS.RWA_TRADING_HUB, signer)
      const tx = await hub.setDexConfig(v2Router, wbnb)
      return tx.wait()
    },
    [signer],
  )

  return useAsyncCallback(fn)
}
