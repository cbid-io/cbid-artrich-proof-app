import { http } from '@/utils/request'
import type {
  SymbolCreatorQueryParams,
  SymbolDetail,
  SymbolDetailQueryParams,
  SymbolHolderItem,
  SymbolHolderQueryParams,
  SymbolHoldingsItem,
  SymbolHoldingsQueryParams,
  SymbolItem,
  SymbolKlineItem,
  SymbolKlineQueryParams,
  SymbolRankQueryParams,
  SymbolRecommendQueryParams,
  SymbolSearchQueryParams,
  SymbolSimilarQueryParams,
  SymbolTradeItem,
  SymbolTradeQueryParams,
} from './data'

/** 对应 SymbolController 短路径 /api/symbol */
const SYMBOL_BASE = '/symbol'

/** RWA Token 接口封装 */
export class SymbolApi {
  queryRecommend(params: SymbolRecommendQueryParams): Promise<SymbolItem[]> {
    return http.post<SymbolItem[]>(`${SYMBOL_BASE}/query/recommend`, params)
  }

  search(params: SymbolSearchQueryParams): Promise<SymbolItem[]> {
    return http.post<SymbolItem[]>(`${SYMBOL_BASE}/search`, params)
  }

  queryByCreator(params: SymbolCreatorQueryParams): Promise<SymbolItem[]> {
    return http.post<SymbolItem[]>(`${SYMBOL_BASE}/query/creator`, params)
  }

  queryDetail(params: SymbolDetailQueryParams): Promise<SymbolDetail> {
    return http.post<SymbolDetail>(`${SYMBOL_BASE}/query/detail`, params)
  }

  queryRank(params: SymbolRankQueryParams = {}): Promise<SymbolItem[]> {
    return http.post<SymbolItem[]>(`${SYMBOL_BASE}/query/rank`, params)
  }

  queryTrade(params: SymbolTradeQueryParams): Promise<SymbolTradeItem[]> {
    return http.post<SymbolTradeItem[]>(`${SYMBOL_BASE}/query/trade`, params)
  }

  queryHolder(params: SymbolHolderQueryParams): Promise<SymbolHolderItem[]> {
    return http.post<SymbolHolderItem[]>(`${SYMBOL_BASE}/query/holder`, params)
  }

  queryKline(params: SymbolKlineQueryParams): Promise<SymbolKlineItem[]> {
    return http.post<SymbolKlineItem[]>(`${SYMBOL_BASE}/query/kline`, params)
  }

  querySimilar(params: SymbolSimilarQueryParams): Promise<SymbolItem[]> {
    return http.post<SymbolItem[]>(`${SYMBOL_BASE}/query/similar`, params)
  }

  /** 我的持仓（按钱包地址，不分页） */
  queryHoldings(params: SymbolHoldingsQueryParams): Promise<SymbolHoldingsItem[]> {
    return http.post<SymbolHoldingsItem[]>(`${SYMBOL_BASE}/query/holdings`, params)
  }
}

export const symbolApi = new SymbolApi()

export * from './data'
