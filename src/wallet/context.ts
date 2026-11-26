import { createContext } from 'react'
import type { BrowserProvider, JsonRpcSigner } from 'ethers'

export interface WalletContextValue {
  /** 当前连接的账户地址 */
  account: string | null
  /** 当前链 ID */
  chainId: number | null
  /** ethers Provider */
  provider: BrowserProvider | null
  /** ethers Signer（写操作使用） */
  signer: JsonRpcSigner | null
  /** 是否连接中 */
  connecting: boolean
  /** 是否处于受支持的网络 */
  isCorrectNetwork: boolean
  connect: () => Promise<void>
  disconnect: () => void
  /** 切换网络，不传则切到默认链 */
  switchNetwork: (targetChainId?: number) => Promise<void>
}

export const WalletContext = createContext<WalletContextValue | null>(null)
