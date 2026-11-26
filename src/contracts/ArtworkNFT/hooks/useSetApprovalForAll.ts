import { useCallback } from 'react'
import type { TransactionReceipt } from 'ethers'
import { useWallet } from '@/wallet/useWallet'
import { useAsyncCallback } from '@/hooks/useAsyncCallback'
import { ArtworkNFTContract } from '@/contracts/ArtworkNFT'

/** 授权/取消授权 operator 操作全部 NFT，返回交易回执 */
export function useSetApprovalForAll() {
  const { signer } = useWallet()

  const fn = useCallback(
    async (
      nftAddress: string,
      operator: string,
      approved: boolean,
    ): Promise<TransactionReceipt | null> => {
      if (!signer) throw new Error('请先连接钱包')
      const tx = await new ArtworkNFTContract(nftAddress, signer).setApprovalForAll(operator, approved)
      return tx.wait()
    },
    [signer],
  )

  return useAsyncCallback(fn)
}
