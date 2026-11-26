import { useCallback } from 'react'
import type { TransactionReceipt } from 'ethers'
import { useWallet } from '@/wallet/useWallet'
import { useAsyncCallback } from '@/hooks/useAsyncCallback'
import { CONTRACT_ADDRESS } from '@/config'
import { RwaTradingHubContract } from '@/contracts/RwaTradingHub'

/** 设置 Bonding Curve 参数（初始虚拟 BNB 储备 / 可售代币量 / 迁移流动性代币量），返回交易回执 */
export function useSetCurveParams() {
  const { signer } = useWallet()

  const fn = useCallback(
    async (vBnb0: bigint, ySale: bigint, yLiquidity: bigint): Promise<TransactionReceipt | null> => {
      if (!signer) throw new Error('请先连接钱包')
      const hub = new RwaTradingHubContract(CONTRACT_ADDRESS.RWA_TRADING_HUB, signer)
      const tx = await hub.setCurveParams(vBnb0, ySale, yLiquidity)
      return tx.wait()
    },
    [signer],
  )

  return useAsyncCallback(fn)
}
