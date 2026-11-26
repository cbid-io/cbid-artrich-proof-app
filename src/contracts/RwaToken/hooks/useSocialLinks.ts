import { useCallback } from 'react'
import { useWallet } from '@/wallet/useWallet'
import { getReadonlyProvider } from '@/wallet/readonlyProvider'
import { useAsyncCallback } from '@/hooks/useAsyncCallback'
import { RwaTokenContract, type SocialLinks } from '@/contracts/RwaToken'

/** 读取代币的社交链接（twitter/website/telegram/debox） */
export function useSocialLinks() {
  const { provider } = useWallet()

  const fn = useCallback(
    async (tokenAddress: string): Promise<SocialLinks> => {
      return new RwaTokenContract(tokenAddress, provider ?? getReadonlyProvider()).socialLinks()
    },
    [provider],
  )

  return useAsyncCallback(fn)
}
