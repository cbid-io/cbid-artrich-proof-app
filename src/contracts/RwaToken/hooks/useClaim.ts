import { useCallback } from 'react'
import type { TransactionReceipt } from 'ethers'
import { useWallet } from '@/wallet/useWallet'
import { useAsyncCallback } from '@/hooks/useAsyncCallback'
import { RwaTokenContract } from '@/contracts/RwaToken'

/** 领取当前账户应得的分红（BNB），返回交易回执 */
export function useClaim() {
  const { signer } = useWallet()

  const fn = useCallback(
    async (tokenAddress: string): Promise<TransactionReceipt | null> => {
      if (!signer) throw new Error('请先连接钱包')
      const tx = await new RwaTokenContract(tokenAddress, signer).claim()
      return tx.wait()
    },
    [signer],
  )

  return useAsyncCallback(fn)
}
