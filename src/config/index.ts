import { bsc, bscTestnet, type AppKitNetwork } from '@reown/appkit/networks'

export const domainResource = 'https://res.art.rich'

/**
 * 全局配置：链信息、合约地址、接口地址等
 */

/** 支持的链配置 */
export interface ChainConfig {
  chainId: number
  chainName: string
  /** 16 进制 chainId，用于 wallet_switchEthereumChain */
  chainIdHex: string
  rpcUrls: string[]
  blockExplorerUrls: string[]
  nativeCurrency: {
    name: string
    symbol: string
    decimals: number
  }
}

/** 链定义的最小结构（viem/AppKit 链对象取值用），规避 AppKitNetwork 联合类型摩擦 */
interface ViemLikeChain {
  id: number
  name: string
  nativeCurrency: { name: string; symbol: string; decimals: number }
  rpcUrls: { default: { http: readonly string[] } }
  blockExplorers?: { default: { url: string } }
}

/** RPC 节点：优先 env（Alchemy），缺省回退链自带公共节点 */
const MAINNET_RPC =
  import.meta.env.VITE_BSC_MAINNET_RPC_URL || bsc.rpcUrls.default.http[0]
const TESTNET_RPC =
  import.meta.env.VITE_BSC_TESTNET_RPC_URL || bscTestnet.rpcUrls.default.http[0]

/** 以 env RPC 覆盖链对象的默认 RPC，返回仍是 AppKitNetwork，供钱包与 ChainConfig 共用 */
function withRpc(chain: AppKitNetwork, rpc: string): AppKitNetwork {
  return { ...chain, rpcUrls: { ...chain.rpcUrls, default: { http: [rpc] } } }
}

/** RPC 已覆盖为 Alchemy 的 AppKit 网络对象（供 appkit.ts 复用） */
export const BSC_MAINNET_NETWORK = withRpc(bsc, MAINNET_RPC)
export const BSC_TESTNET_NETWORK = withRpc(bscTestnet, TESTNET_RPC)

/** 由链定义派生 ChainConfig，保持既有形状供全局消费方使用 */
function toChainConfig(chain: ViemLikeChain): ChainConfig {
  return {
    chainId: chain.id,
    chainName: chain.name,
    chainIdHex: `0x${chain.id.toString(16)}`,
    rpcUrls: [...chain.rpcUrls.default.http],
    blockExplorerUrls: chain.blockExplorers ? [chain.blockExplorers.default.url] : [],
    nativeCurrency: { ...chain.nativeCurrency },
  }
}

/** BSC 主网 */
export const BSC_MAINNET: ChainConfig = toChainConfig(
  BSC_MAINNET_NETWORK as unknown as ViemLikeChain,
)

/** BSC 测试网 */
export const BSC_TESTNET: ChainConfig = toChainConfig(
  BSC_TESTNET_NETWORK as unknown as ViemLikeChain,
)

/**
 * 是否主网：由构建 mode 决定（生产=正式网/主网，开发=测试网）。
 * 也允许 VITE_DEFAULT_CHAIN_ID 显式覆盖（56=主网，其它=测试网）。
 */
export const IS_MAINNET =
  import.meta.env.VITE_DEFAULT_CHAIN_ID != null
    ? Number(import.meta.env.VITE_DEFAULT_CHAIN_ID) === BSC_MAINNET.chainId
    : import.meta.env.MODE === 'production'

/** 当前唯一启用的网络对象（供钱包 appkit 复用） */
export const ACTIVE_NETWORK = IS_MAINNET ? BSC_MAINNET_NETWORK : BSC_TESTNET_NETWORK

/** 当前唯一启用的链配置 */
export const ACTIVE_CHAIN: ChainConfig = IS_MAINNET ? BSC_MAINNET : BSC_TESTNET

/** 支持的链集合：单网络，仅含当前启用链 */
export const CHAINS: Record<number, ChainConfig> = {
  [ACTIVE_CHAIN.chainId]: ACTIVE_CHAIN,
}

/** 支持的链 ID 列表（单网络） */
export const SUPPORTED_CHAIN_IDS = Object.keys(CHAINS).map(Number)

/** 默认链 ID：即当前启用链 */
export const DEFAULT_CHAIN_ID = ACTIVE_CHAIN.chainId

/** 默认链：即当前启用链 */
export const DEFAULT_CHAIN = ACTIVE_CHAIN

/** 区块浏览器根地址（无尾斜杠），默认用当前环境默认链 */
export function getExplorerBaseUrl(chainId: number = DEFAULT_CHAIN_ID): string {
  const base =
    CHAINS[chainId]?.blockExplorerUrls?.[0] ?? DEFAULT_CHAIN.blockExplorerUrls[0] ?? ''
  return base.replace(/\/$/, '')
}

/** 合约/地址在区块浏览器中的页面 */
export function getAddressExplorerUrl(address: string, chainId: number = DEFAULT_CHAIN_ID): string {
  const base = getExplorerBaseUrl(chainId)
  if (!base || !address) {
    return ''
  }
  return `${base}/address/${address}`
}

/** 代币在区块浏览器中的详情页（/token/{address}） */
export function getTokenExplorerUrl(address: string, chainId: number = DEFAULT_CHAIN_ID): string {
  const base = getExplorerBaseUrl(chainId)
  if (!base || !address) {
    return ''
  }
  return `${base}/token/${address}`
}

/** NFT 在区块浏览器中的页面（/nft/{contract}/{tokenId}） */
export function getNftExplorerUrl(
  contract: string,
  tokenId: string | number,
  chainId: number = DEFAULT_CHAIN_ID,
): string {
  const base = getExplorerBaseUrl(chainId)
  if (!base || !contract || tokenId === '' || tokenId == null) {
    return ''
  }
  return `${base}/nft/${contract}/${tokenId}`
}

/** 判断链是否受支持 */
export function isSupportedChain(chainId: number | null): boolean {
  return chainId != null && SUPPORTED_CHAIN_IDS.includes(chainId)
}

/** 合约地址集合，按合约名称索引（可按链区分，此处示例统一地址） */
export const CONTRACT_ADDRESS = {
  /** 示例 ERC20 代币地址，部署后替换 */
  ERC20: '0x0000000000000000000000000000000000000000',
  /** RwaLaunchFactory 工厂合约地址，按环境从 .env.[mode] 注入 */
  RWA_LAUNCH_FACTORY: import.meta.env.VITE_RWA_LAUNCH_FACTORY_ADDRESS ?? '',
  /** Flap Portal。BNB Chain 与测试网地址相同 */
  FLAP_PORTAL: '0x000042108465206185A077Edc3F3fd2b49060000',
  /** FlapLaunchFactory，按环境从 .env.[mode] 注入 */
  FLAP_LAUNCH_FACTORY: import.meta.env.VITE_FLAP_LAUNCH_FACTORY_ADDRESS ?? '',
  /** RwaTradingHub 交易中心（Bonding Curve 买卖）地址，按环境从 .env.[mode] 注入 */
  RWA_TRADING_HUB: import.meta.env.VITE_RWA_TRADING_HUB_ADDRESS ?? '',
} as const

/** 后端接口基础地址 */
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? '/api'
