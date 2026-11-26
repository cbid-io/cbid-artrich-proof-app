/// <reference types="vite/client" />

declare module '*.module.css' {
  const classes: { readonly [key: string]: string }
  export default classes
}

interface ImportMetaEnv {
  readonly VITE_API_BASE_URL?: string
  readonly VITE_DEFAULT_CHAIN_ID?: string
  readonly VITE_BSC_MAINNET_RPC_URL?: string
  readonly VITE_BSC_TESTNET_RPC_URL?: string
  readonly VITE_REOWN_PROJECT_ID?: string
  readonly VITE_RWA_LAUNCH_FACTORY_ADDRESS?: string
  readonly VITE_FLAP_LAUNCH_FACTORY_ADDRESS?: string
  readonly VITE_RWA_TRADING_HUB_ADDRESS?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
