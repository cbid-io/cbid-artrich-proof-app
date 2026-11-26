import { useCallback } from 'react'
import type { TransactionReceipt } from 'ethers'
import { useWallet } from '@/wallet/useWallet'
import { useAsyncCallback } from '@/hooks/useAsyncCallback'
import { PancakeRouterContract } from '@/contracts/PancakeRouter'
import type { TradeSide } from '@/pages/Trade/types'

interface PancakeSwapArgs {
  router: string
  side: TradeSide
  amount: bigint
  amountOutMin: bigint
  path: string[]
  to: string
}

/** 在 PancakeSwap 上买卖（支持转账税）。买入 amount 为 BNB wei，卖出 amount 为代币数量 */
export function usePancakeSwap() {
  const { signer } = useWallet()

  const fn = useCallback(
    async (args: PancakeSwapArgs): Promise<TransactionReceipt | null> => {
      if (!signer) throw new Error('请先连接钱包')
      const router = new PancakeRouterContract(args.router, signer)
      const deadline = BigInt(Math.floor(Date.now() / 1000) + 20 * 60)
      const tx =
        args.side === 'buy'
          ? await router.swapExactETHForTokensSupportingFeeOnTransferTokens(
              args.amountOutMin,
              args.path,
              args.to,
              deadline,
              args.amount,
            )
          : await router.swapExactTokensForETHSupportingFeeOnTransferTokens(
              args.amount,
              args.amountOutMin,
              args.path,
              args.to,
              deadline,
            )
      return tx.wait()
    },
    [signer],
  )

  return useAsyncCallback(fn)
}
