import { useCallback } from 'react'
import { useWallet } from '@/wallet/useWallet'
import { getReadonlyProvider } from '@/wallet/readonlyProvider'
import { useAsyncCallback } from '@/hooks/useAsyncCallback'
import { ArtworkNFTContract } from '@/contracts/ArtworkNFT'

/** 查询某地址持有的 NFT 数量（默认当前账户） */
export function useNftBalanceOf() {
  const { provider, account } = useWallet()

  const fn = useCallback(
    async (nftAddress: string, owner?: string): Promise<bigint> => {
      const target = owner ?? account
      if (!target) throw new Error('缺少查询地址')
      return new ArtworkNFTContract(nftAddress, provider ?? getReadonlyProvider()).balanceOf(target)
    },
    [provider, account],
  )

  return useAsyncCallback(fn)
}
