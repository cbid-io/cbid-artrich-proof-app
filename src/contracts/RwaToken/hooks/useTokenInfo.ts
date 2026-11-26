import { useCallback } from 'react'
import { useWallet } from '@/wallet/useWallet'
import { getReadonlyProvider } from '@/wallet/readonlyProvider'
import { useAsyncCallback } from '@/hooks/useAsyncCallback'
import { RwaTokenContract, type TokenInfo } from '@/contracts/RwaToken'

/** 读取代币基础信息（name/symbol/decimals/totalSupply） */
export function useTokenInfo() {
  const { provider } = useWallet()

  const fn = useCallback(
    async (tokenAddress: string): Promise<TokenInfo> => {
      const erc20 = new RwaTokenContract(tokenAddress, provider ?? getReadonlyProvider())
      return erc20.getTokenInfo()
    },
    [provider],
  )

  return useAsyncCallback(fn)
}
