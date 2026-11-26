/**
 * Symbol（RWA Token）模块接口的参数与返回类型
 */

export interface SymbolRecommendQueryParams {
  /** 第一页从 1 开始 */
  pageIndex: number
  pageSize: number
}

export interface SymbolSearchQueryParams {
  keyword?: string
  nftContract?: string
  nftTokenId?: number
  creator?: string
  /** curve=内盘 / launched=已毕业；热门代币不传 */
  marketType?: string
  pageIndex: number
  pageSize: number
}

export interface SymbolDetailQueryParams {
  token: string
}

/** 相似代币（不分页，服务端最多 7 条） */
export interface SymbolSimilarQueryParams {
  token: string
}

/** 按创建者地址查询代币列表 */
export interface SymbolCreatorQueryParams {
  creator: string
  /** 第一页从 1 开始 */
  pageIndex: number
  pageSize: number
}

/** 排行榜（无分页，服务端最多 20 条） */
export type SymbolRankQueryParams = Record<string, never> | object

/** 列表项，对应 SymbolQueryDto */
export interface SymbolItem {
  token: string
  name?: string
  symbol?: string
  symbolImage?: string
  creator?: string
  nftContract?: string
  nftTokenId?: number
  totalSupply?: number | string
  /** 链上已销毁代币数量（balanceOf(dead)） */
  burnAmount?: number | string
  currentPrice?: number | string
  marketCap?: number | string
  liquidity?: number | string
  graduationProgress?: number | string
  /** 毕业阈值 BNB（需募集总量） */
  graduationThreshold?: number | string
  /** 历史已分配分红 BNB 累计 */
  totalDividendsDistributed?: number | string
  /** 暂存未分配分红 BNB */
  pendingUndistributedDividends?: number | string
  /** 近 24 小时成交额（BNB） */
  volume24h?: number | string
  /** 持币地址数 */
  holders?: number
  /** 近 5 分钟价格变化（%） */
  change5m?: number | string
  /** 近 1 小时价格变化（%） */
  change1h?: number | string
  /** 近 4 小时价格变化（%） */
  change4h?: number | string
  /** 近 24 小时价格变化（%） */
  change24h?: number | string
  /** curve=内盘 / launched=已毕业 */
  marketType?: string
  /** 毕业后 PancakeSwap Pair 地址 */
  pair?: string
  createTime?: number
}

/** 详情，对应 SymbolDetailQueryDto */
export interface SymbolDetail extends SymbolItem {
  marketingWallet?: string
  factory?: string
  hub?: string
  marketingTax?: number | string
  burnTax?: number | string
  dividendTax?: number | string
  minBalanceForDividends?: number | string
  ySale?: number | string
  saleTokensRemaining?: number | string
  realBnbRaised?: number | string
  txStatus?: string
  fromAddressOriginal?: string
  blockNum?: number
  /** Twitter / X 链接 */
  twitter?: string
  /** 官网链接 */
  website?: string
  /** Telegram 链接 */
  telegram?: string
  /** Debox 链接 */
  debox?: string
}

/** 成交流水查询 */
export interface SymbolTradeQueryParams {
  token: string
  /** 第一页从 1 开始 */
  pageIndex: number
  pageSize: number
}

/** 成交流水项，对应 SymbolTradeQueryDto */
export interface SymbolTradeItem {
  id?: number
  token?: string
  /** 0=买 1=卖 */
  side?: number
  /** 0=曲线 1=代理 2=DEX */
  market?: number
  trader?: string
  bnbAmount?: number | string
  tokenAmount?: number | string
  price?: number | string
  realBnbRaised?: number | string
  txHash?: string
  logIndex?: number
  blockNum?: number
  /** 成交时间（秒） */
  tradeTime?: number
}

/** 持币地址查询参数，对应 SymbolHolderQueryForm */
export interface SymbolHolderQueryParams {
  token: string
  /** 第一页从 1 开始 */
  pageIndex: number
  pageSize: number
}

/** 持币地址项，对应 SymbolHolderQueryDto */
export interface SymbolHolderItem {
  trader?: string
  balance?: number | string
  /** 占总供应量比例（%） */
  pct?: number | string
}

/** K 线周期 */
export type SymbolKlineInterval = '1m' | '5m' | '15m' | '1h' | '4h'

/** K 线查询参数，对应 SymbolKlineQueryForm */
export interface SymbolKlineQueryParams {
  token: string
  interval: SymbolKlineInterval
  from?: number
  to?: number
  limit?: number
}

/** K 线蜡烛，对应 SymbolKlineQueryDto（仅有成交桶） */
export interface SymbolKlineItem {
  time: number
  open: number | string
  high: number | string
  low: number | string
  close: number | string
  volume?: number | string
  volumeBnb?: number | string
}

/** 我的持仓查询（不分页） */
export interface SymbolHoldingsQueryParams {
  /** 钱包地址（对应成交流水 trader） */
  trader: string
}

/** 我的持仓项，对应 SymbolHoldingsQueryDto（含曾持仓现为 0） */
export interface SymbolHoldingsItem {
  token: string
  name?: string
  symbol?: string
  symbolImage?: string
  /** 创建者地址 */
  creator?: string
  /** 净持仓数量（买加卖减） */
  balance?: number | string
  /** 当前价格（BNB/枚） */
  currentPrice?: number | string
  /** 持仓市值（BNB） */
  marketValue?: number | string
  /** 近 24 小时价格变化（%） */
  change24h?: number | string
  /** curve=内盘 / launched=已毕业 */
  marketType?: string
  /** 毕业后 PancakeSwap Pair 地址 */
  pair?: string
}
