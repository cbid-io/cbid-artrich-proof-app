import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { BrowserProvider, type Eip1193Provider, type JsonRpcSigner } from 'ethers'
import {
  useAppKit,
  useAppKitAccount,
  useAppKitNetwork,
  useAppKitProvider,
  useDisconnect,
} from '@reown/appkit/react'
import { isSupportedChain } from '@/config'
import { NETWORK_BY_CHAIN_ID } from './appkit'
import { WalletContext, type WalletContextValue } from './context'

/**
 * 钱包全局状态提供者。
 * 底层由 Reown AppKit（WalletConnect）驱动，对外仍暴露统一的 useWallet 接口，
 * 合约 hooks 依赖的 provider/signer 由 AppKit 注入的 EIP-1193 provider 构建。
 */
export function WalletProvider({ children }: { children: ReactNode }) {
  const { open } = useAppKit()
  const { disconnect } = useDisconnect()
  const { address, isConnected } = useAppKitAccount()
  const { chainId, switchNetwork: appKitSwitchNetwork } = useAppKitNetwork()
  const { walletProvider } = useAppKitProvider<Eip1193Provider>('eip155')

  const [provider, setProvider] = useState<BrowserProvider | null>(null)
  const [signer, setSigner] = useState<JsonRpcSigner | null>(null)

  const numericChainId = chainId != null ? Number(chainId) : null

  // 依据 AppKit 注入的 walletProvider 构建 ethers Provider / Signer
  useEffect(() => {
    let cancelled = false
    if (walletProvider && isConnected) {
      const browserProvider = new BrowserProvider(walletProvider)
      browserProvider
        .getSigner()
        .then((nextSigner) => {
          if (cancelled) return
          setProvider(browserProvider)
          setSigner(nextSigner)
        })
        .catch(() => {
          if (!cancelled) {
            setProvider(null)
            setSigner(null)
          }
        })
    } else {
      setProvider(null)
      setSigner(null)
    }
    return () => {
      cancelled = true
    }
  }, [walletProvider, isConnected, numericChainId])

  const value = useMemo<WalletContextValue>(
    () => ({
      account: address ?? null,
      chainId: numericChainId,
      provider,
      signer,
      connecting: false,
      isCorrectNetwork: isSupportedChain(numericChainId),
      connect: async () => {
        await open()
      },
      disconnect: () => {
        void disconnect()
      },
      switchNetwork: async (targetChainId) => {
        const target = targetChainId
          ? NETWORK_BY_CHAIN_ID[targetChainId]
          : undefined
        // 不传则打开网络选择弹窗
        if (target) appKitSwitchNetwork(target)
        else open({ view: 'Networks' })
      },
    }),
    [address, numericChainId, provider, signer, open, disconnect, appKitSwitchNetwork],
  )

  return <WalletContext.Provider value={value}>{children}</WalletContext.Provider>
}
