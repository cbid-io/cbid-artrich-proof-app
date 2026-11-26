import { useCallback } from 'react'
import type { TransactionReceipt } from 'ethers'
import { useWallet } from '@/wallet/useWallet'
import { useAsyncCallback } from '@/hooks/useAsyncCallback'
import { ArtworkNFTContract } from '@/contracts/ArtworkNFT'

/** 转移 NFT 合约所有权（需 owner），返回交易回执 */
export function useNftTransferOwnership() {
  const { signer } = useWallet()

  const fn = useCallback(
    async (nftAddress: string, newOwner: string): Promise<TransactionReceipt | null> => {
      if (!signer) throw new Error('请先连接钱包')
      const tx = await new ArtworkNFTContract(nftAddress, signer).transferOwnership(newOwner)
      return tx.wait()
    },
    [signer],
  )

  return useAsyncCallback(fn)
}
