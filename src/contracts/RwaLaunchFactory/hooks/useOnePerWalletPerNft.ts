import { useCallback } from 'react'
import { useWallet } from '@/wallet/useWallet'
import { useAsyncCallback } from '@/hooks/useAsyncCallback'
import { getReadonlyProvider } from '@/wallet/readonlyProvider'
import { CONTRACT_ADDRESS } from '@/config'
import { RwaLaunchFactoryContract } from '@/contracts/RwaLaunchFactory'

/** 读取是否开启「每钱包每 NFT 限发一次」开关（只读） */
export function useOnePerWalletPerNft() {
  const { provider } = useWallet()

  const fn = useCallback(async (): Promise<boolean> => {
    const factory = new RwaLaunchFactoryContract(
      CONTRACT_ADDRESS.RWA_LAUNCH_FACTORY,
      provider ?? getReadonlyProvider(),
    )
    return factory.onePerWalletPerNft()
  }, [provider])

  return useAsyncCallback(fn)
}
