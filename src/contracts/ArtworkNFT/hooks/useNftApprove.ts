import { useCallback } from 'react'
import type { TransactionReceipt } from 'ethers'
import { useWallet } from '@/wallet/useWallet'
import { useAsyncCallback } from '@/hooks/useAsyncCallback'
import { ArtworkNFTContract } from '@/contracts/ArtworkNFT'

/** 授权某地址操作指定 tokenId，返回交易回执 */
export function useNftApprove() {
  const { signer } = useWallet()

  const fn = useCallback(
    async (nftAddress: string, to: string, tokenId: bigint): Promise<TransactionReceipt | null> => {
      if (!signer) throw new Error('请先连接钱包')
      const tx = await new ArtworkNFTContract(nftAddress, signer).approve(to, tokenId)
      return tx.wait()
    },
    [signer],
  )

  return useAsyncCallback(fn)
}
