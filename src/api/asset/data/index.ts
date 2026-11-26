/**
 * 资产模块接口的参数与返回数据类型。
 */

/** 资产数据结构，按后端实际返回调整 */
export interface AssetItem {
  id: string
  name: string
  symbol: string
  tokenAddress: string
  price: string
  totalSupply: string
  cover?: string
}

export interface AssetListParams {
  page?: number
  pageSize?: number
  keyword?: string
}

export interface AssetListResult {
  list: AssetItem[]
  total: number
}
