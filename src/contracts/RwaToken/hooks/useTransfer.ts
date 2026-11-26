import { useCallback } from 'react'
import type { TransactionReceipt } from 'ethers'
import { useWallet } from '@/wallet/useWallet'
import { useAsyncCallback } from '@/hooks/useAsyncCallback'
import { RwaTokenContract } from '@/contracts/RwaToken'

/** 转账代币到指定地址，返回交易回执 */
export function useTransfer() {
  const { signer } = useWallet()

  const fn = useCallback(
    async (
      tokenAddress: string,
      to: string,
      amount: bigint,
    ): Promise<TransactionReceipt | null> => {
      if (!signer) throw new Error('请先连接钱包')
      const erc20 = new RwaTokenContract(tokenAddress, signer)
      const tx = await erc20.transfer(to, amount)
      return tx.wait()
    },
    [signer],
  )

  return useAsyncCallback(fn)
}
