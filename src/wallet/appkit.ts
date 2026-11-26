import { createAppKit } from '@reown/appkit/react'
import { EthersAdapter } from '@reown/appkit-adapter-ethers'
import { type AppKitNetwork } from '@reown/appkit/networks'
import { ACTIVE_NETWORK } from '@/config'

/**
 * Reown AppKit（WalletConnect）初始化。
 * projectId 需在 https://dashboard.reown.com 申请后填入 .env：VITE_REOWN_PROJECT_ID
 */
const projectId = import.meta.env.VITE_REOWN_PROJECT_ID ?? 'YOUR_REOWN_PROJECT_ID'

/** 支持的网络：单网络，仅当前 mode 对应链（RPC 已在 config 覆盖为 Alchemy 节点） */
export const APPKIT_NETWORKS: [AppKitNetwork, ...AppKitNetwork[]] = [ACTIVE_NETWORK]

/** chainId -> AppKitNetwork，供按链切换使用（单网络） */
export const NETWORK_BY_CHAIN_ID: Record<number, AppKitNetwork> = {
  [ACTIVE_NETWORK.id as number]: ACTIVE_NETWORK,
}

export const appKit = createAppKit({
  adapters: [new EthersAdapter()],
  networks: APPKIT_NETWORKS,
  defaultNetwork: ACTIVE_NETWORK,
  projectId,
  metadata: {
    name: 'Proof of Art Launch',
    description: 'Real World Assets on-chain launchpad',
    url: window.location.origin,
    icons: [`${window.location.origin}/favicon.svg`],
  },
  features: {
    analytics: false,
    email: true,
    socials: [
      'google',
      'x',
      'discord',
      'github',
      'apple',
      'facebook',
      'farcaster',
    ],
    emailShowWallets: true,
  },
  // 固定暗色，避免跟随系统浅色导致按钮/弹窗发白（鎏金主色在 ConnectWallet 组件内注入）
  themeMode: 'dark',
})
