import { useCallback } from 'react'
import type { TransactionReceipt } from 'ethers'
import { useWallet } from '@/wallet/useWallet'
import { useAsyncCallback } from '@/hooks/useAsyncCallback'
import { ArtworkNFTContract } from '@/contracts/ArtworkNFT'

/** 铸造单个 NFT（to/name/fullURI），返回交易回执 */
export function useMint() {
  const { signer } = useWallet()

  const fn = useCallback(
    async (
      nftAddress: string,
      to: string,
      name_: string,
      fullURI: string,
    ): Promise<TransactionReceipt | null> => {
      if (!signer) throw new Error('请先连接钱包')
      const tx = await new ArtworkNFTContract(nftAddress, signer).mint(to, name_, fullURI)
      return tx.wait()
    },
    [signer],
  )

  return useAsyncCallback(fn)
}
