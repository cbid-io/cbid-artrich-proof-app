import { useCallback } from 'react'
import type { TransactionReceipt } from 'ethers'
import { useWallet } from '@/wallet/useWallet'
import { useAsyncCallback } from '@/hooks/useAsyncCallback'
import { CONTRACT_ADDRESS } from '@/config'
import { RwaTradingHubContract } from '@/contracts/RwaTradingHub'

/** 设置反狙击配置（持续秒数 / 早期最大持仓占比 / 创建者最大买入占比），返回交易回执 */
export function useSetAntiSnipeConfig() {
  const { signer } = useWallet()

  const fn = useCallback(
    async (
      antiSnipeSeconds: bigint,
      maxEarlyHoldBps: bigint,
      maxCreatorBuyBps: bigint,
    ): Promise<TransactionReceipt | null> => {
      if (!signer) throw new Error('请先连接钱包')
      const hub = new RwaTradingHubContract(CONTRACT_ADDRESS.RWA_TRADING_HUB, signer)
      const tx = await hub.setAntiSnipeConfig(antiSnipeSeconds, maxEarlyHoldBps, maxCreatorBuyBps)
      return tx.wait()
    },
    [signer],
  )

  return useAsyncCallback(fn)
}
