import { useContext } from 'react'
import { WalletContext } from './context'

/** 获取钱包全局状态，必须在 WalletProvider 内使用 */
export function useWallet() {
  const context = useContext(WalletContext)
  if (!context) {
    throw new Error('useWallet 必须在 WalletProvider 内使用')
  }
  return context
}
