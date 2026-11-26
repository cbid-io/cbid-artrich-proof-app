import { useCallback } from 'react'
import type { TransactionReceipt } from 'ethers'
import { useWallet } from '@/wallet/useWallet'
import { useAsyncCallback } from '@/hooks/useAsyncCallback'
import { CONTRACT_ADDRESS } from '@/config'
import { RwaTradingHubContract } from '@/contracts/RwaTradingHub'

/** 注册代币到交易中心（开启 Bonding Curve），返回交易回执 */
export function useRegister() {
  const { signer } = useWallet()

  const fn = useCallback(
    async (token: string): Promise<TransactionReceipt | null> => {
      if (!signer) throw new Error('请先连接钱包')
      const hub = new RwaTradingHubContract(
        CONTRACT_ADDRESS.RWA_TRADING_HUB,
        signer,
      )
      const tx = await hub.register(token)
      return tx.wait()
    },
    [signer],
  )

  return useAsyncCallback(fn)
}
