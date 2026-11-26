import { useCallback } from 'react'
import type { TransactionReceipt } from 'ethers'
import { useWallet } from '@/wallet/useWallet'
import { useAsyncCallback } from '@/hooks/useAsyncCallback'
import { ArtworkNFTContract } from '@/contracts/ArtworkNFT'

/** 转移指定 tokenId（from → to），返回交易回执 */
export function useNftTransferFrom() {
  const { signer } = useWallet()

  const fn = useCallback(
    async (
      nftAddress: string,
      from: string,
      to: string,
      tokenId: bigint,
    ): Promise<TransactionReceipt | null> => {
      if (!signer) throw new Error('请先连接钱包')
      const tx = await new ArtworkNFTContract(nftAddress, signer).transferFrom(from, to, tokenId)
      return tx.wait()
    },
    [signer],
  )

  return useAsyncCallback(fn)
}
