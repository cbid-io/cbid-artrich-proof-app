import { useCallback } from 'react'
import type { TransactionReceipt } from 'ethers'
import { useWallet } from '@/wallet/useWallet'
import { useAsyncCallback } from '@/hooks/useAsyncCallback'
import { RwaTokenContract } from '@/contracts/RwaToken'

/** 从 from 地址转账代币到 to（需已授权），返回交易回执 */
export function useTransferFrom() {
  const { signer } = useWallet()

  const fn = useCallback(
    async (
      tokenAddress: string,
      from: string,
      to: string,
      amount: bigint,
    ): Promise<TransactionReceipt | null> => {
      if (!signer) throw new Error('请先连接钱包')
      const tx = await new RwaTokenContract(tokenAddress, signer).transferFrom(from, to, amount)
      return tx.wait()
    },
    [signer],
  )

  return useAsyncCallback(fn)
}
