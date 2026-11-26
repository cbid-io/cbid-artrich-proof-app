import { useCallback } from 'react'
import type { TransactionReceipt } from 'ethers'
import { useWallet } from '@/wallet/useWallet'
import { useAsyncCallback } from '@/hooks/useAsyncCallback'
import { CONTRACT_ADDRESS } from '@/config'
import { RwaTradingHubContract } from '@/contracts/RwaTradingHub'

/** 设置平台 / 二级市场手续费收款地址，返回交易回执 */
export function useSetFeeAddresses() {
  const { signer } = useWallet()

  const fn = useCallback(
    async (platformFeeAddress: string, secondaryFeeAddress: string): Promise<TransactionReceipt | null> => {
      if (!signer) throw new Error('请先连接钱包')
      const hub = new RwaTradingHubContract(CONTRACT_ADDRESS.RWA_TRADING_HUB, signer)
      const tx = await hub.setFeeAddresses(platformFeeAddress, secondaryFeeAddress)
      return tx.wait()
    },
    [signer],
  )

  return useAsyncCallback(fn)
}
