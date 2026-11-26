import { useCallback } from 'react'
import type { TransactionReceipt } from 'ethers'
import { useWallet } from '@/wallet/useWallet'
import { useAsyncCallback } from '@/hooks/useAsyncCallback'
import { RwaTokenContract } from '@/contracts/RwaToken'

/** 授权 spender 使用指定额度的代币，返回交易回执 */
export function useApprove() {
  const { signer } = useWallet()

  const fn = useCallback(
    async (
      tokenAddress: string,
      spender: string,
      amount: bigint,
    ): Promise<TransactionReceipt | null> => {
      if (!signer) throw new Error('请先连接钱包')
      const erc20 = new RwaTokenContract(tokenAddress, signer)
      const tx = await erc20.approve(spender, amount)
      return tx.wait()
    },
    [signer],
  )

  return useAsyncCallback(fn)
}
