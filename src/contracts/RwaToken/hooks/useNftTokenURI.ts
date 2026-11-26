import { useCallback } from 'react'
import { useWallet } from '@/wallet/useWallet'
import { getReadonlyProvider } from '@/wallet/readonlyProvider'
import { useAsyncCallback } from '@/hooks/useAsyncCallback'
import { RwaTokenContract } from '@/contracts/RwaToken'

/** 查询代币绑定 NFT 的元数据 URI */
export function useNftTokenURI() {
  const { provider } = useWallet()

  const fn = useCallback(
    async (tokenAddress: string): Promise<string> => {
      return new RwaTokenContract(tokenAddress, provider ?? getReadonlyProvider()).nftTokenURI()
    },
    [provider],
  )

  return useAsyncCallback(fn)
}
