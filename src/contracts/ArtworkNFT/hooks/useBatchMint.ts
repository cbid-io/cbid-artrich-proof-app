import { useCallback } from 'react'
import type { TransactionReceipt } from 'ethers'
import { useWallet } from '@/wallet/useWallet'
import { useAsyncCallback } from '@/hooks/useAsyncCallback'
import { ArtworkNFTContract } from '@/contracts/ArtworkNFT'

/** 批量铸造 NFT（to/names[]/baseURI），返回交易回执 */
export function useBatchMint() {
  const { signer } = useWallet()

  const fn = useCallback(
    async (
      nftAddress: string,
      to: string,
      names: string[],
      baseURI: string,
    ): Promise<TransactionReceipt | null> => {
      if (!signer) throw new Error('请先连接钱包')
      const tx = await new ArtworkNFTContract(nftAddress, signer).batchMint(to, names, baseURI)
      return tx.wait()
    },
    [signer],
  )

  return useAsyncCallback(fn)
}
