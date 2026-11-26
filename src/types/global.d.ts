import type { Eip1193Provider } from 'ethers'

declare global {
  interface Window {
    ethereum?: Eip1193Provider & {
      on?: (event: string, handler: (...args: unknown[]) => void) => void
      removeListener?: (
        event: string,
        handler: (...args: unknown[]) => void,
      ) => void
      isMetaMask?: boolean
    }
  }
}

/** Reown AppKit（WalletConnect）Web Component 的 JSX 声明 */
declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'appkit-button': React.DetailedHTMLProps<
        React.HTMLAttributes<HTMLElement> & {
          balance?: 'show' | 'hide'
          size?: 'md' | 'sm'
          label?: string
          loadingLabel?: string
          disabled?: boolean
        },
        HTMLElement
      >
      'appkit-network-button': React.DetailedHTMLProps<
        React.HTMLAttributes<HTMLElement> & { disabled?: boolean },
        HTMLElement
      >
    }
  }
}

export {}
