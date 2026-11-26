/** FlapLaunchFactory 与单轮 Launcher 的读取 ABI */
export const FLAP_LAUNCH_FACTORY_ABI = [
  'function artworkCollection() view returns (address)',
  'function redemptionVault() view returns (address)',
  'function latestLauncher(address collection, uint256 tokenId) view returns (address)',
  'function blockedTokenIds(uint256 tokenId) view returns (bool)',
  'function mintedToVault(uint256 tokenId) view returns (bool)',
  'event FlapLauncherCreated(address indexed launcher, address indexed creator, bytes32 indexed salt)',
] as const

export const FLAP_LAUNCHER_ABI = [
  'function status() view returns (uint8)',
  'function target() view returns (uint256)',
  'function raised() view returns (uint256)',
  'function remaining() view returns (uint256)',
  'function deadline() view returns (uint64)',
  'function retryDeadline() view returns (uint64)',
  'function contributions(address) view returns (uint256)',
  'function refundable(address) view returns (uint256)',
  'function credits(address) view returns (uint256)',
  'function icoTokens() view returns (uint256)',
  'function creator() view returns (address)',
  'function token() view returns (address)',
  'function pair() view returns (address)',
  'function name() view returns (string)',
  'function symbol() view returns (string)',
  'function claimableBuyer(address) view returns (uint256)',
  'function claimableCreator() view returns (uint256)',
  'function contribute() payable',
  'function retryLiquidity()',
  'function refund(address recipient)',
  'function withdrawCredit(address recipient)',
  'function claimBuyer()',
  'function claimCreator()',
] as const

/** 作品是否已铸入金库。工厂和 NFT 都可能暴露该读取，调用方按地址尝试 */
export const MINTED_TO_VAULT_ABI = [
  'function mintedToVault(uint256 tokenId) view returns (bool)',
] as const
