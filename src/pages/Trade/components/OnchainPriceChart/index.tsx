import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import styles from './index.module.css'

type ChartProvider = 'dexscreener' | 'geckoterminal'

interface OnchainPriceChartProps {
  chainId: number
  /** PancakeSwap 交易对（pool/pair）地址 */
  poolAddress: string | null
  /** 交易对地址解析中 */
  loading?: boolean
  height?: number
}

/** chainId -> DexScreener / GeckoTerminal 的链 slug */
function chainIdToEmbedSlug(chainId: number): string | null {
  if (chainId === 56) return 'bsc'
  if (chainId === 97) return 'bsc-testnet'
  if (chainId === 1) return 'eth'
  return null
}

function buildDexScreenerEmbedSrc(chainSlug: string, poolAddress: string): string {
  const q = new URLSearchParams({ embed: '1', theme: 'dark', info: '0', trades: '0' })
  return `https://dexscreener.com/${chainSlug}/${poolAddress}?${q.toString()}`
}

function buildGeckoTerminalEmbedSrc(chainSlug: string, poolAddress: string): string {
  const q = new URLSearchParams({ embed: '1', info: '0', trades: '0', theme: 'dark' })
  return `https://www.geckoterminal.com/${chainSlug}/pools/${poolAddress}?${q.toString()}`
}

/**
 * 外盘链上行情图：DexScreener 嵌入为主，加载失败回退 GeckoTerminal。
 * 两者内部均为 TradingView 风格 K 线，自带周期切换/成交/深度。
 */
export function OnchainPriceChart({
  chainId,
  poolAddress,
  loading,
  height = 360,
}: OnchainPriceChartProps) {
  const { t } = useTranslation()
  const [provider, setProvider] = useState<ChartProvider>('dexscreener')
  const chainSlug = chainIdToEmbedSlug(chainId)

  // 切换代币/链时回到主 provider
  useEffect(() => {
    setProvider('dexscreener')
  }, [poolAddress, chainId])

  const placeholder = (text: string) => (
    <div className={styles.placeholder} style={{ height }}>
      {text}
    </div>
  )

  if (!chainSlug) return placeholder(t('trade.chart.unsupportedNetwork'))
  if (loading) return placeholder(t('trade.chart.loading'))
  if (!poolAddress) return placeholder(t('trade.chart.noPool'))

  const src =
    provider === 'dexscreener'
      ? buildDexScreenerEmbedSrc(chainSlug, poolAddress)
      : buildGeckoTerminalEmbedSrc(chainSlug, poolAddress)

  return (
    <div className={styles.container} style={{ height }}>
      <iframe
        key={`${provider}:${chainSlug}:${poolAddress}`}
        className={styles.frame}
        src={src}
        title="Onchain price chart"
        loading="lazy"
        referrerPolicy="no-referrer"
        sandbox="allow-scripts allow-same-origin allow-popups allow-forms"
        onError={() => {
          if (provider === 'dexscreener') setProvider('geckoterminal')
        }}
      />
    </div>
  )
}
