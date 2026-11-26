/** Portal 创建募资轮所需的最小 ABI */
export const FLAP_PORTAL_ABI = [
  'function SALT_LOCK_FEE() view returns (uint256)',
  'function launcherFactoryMultiplier(address factory) view returns (bool enabled, uint16 multiplierBps)',
  'function launchQuoteConfig(uint8 kind, address quoteToken) view returns (bool enabled, uint256 quotePriceUsd)',
  'function newLauncher(address launcherFactory, bytes data) payable returns (address launcher)',
] as const
