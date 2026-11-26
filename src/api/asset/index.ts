import { http } from '@/utils/request'
import type { AssetItem, AssetListParams, AssetListResult } from './data'

/**
 * 资产相关接口封装类。
 * 通过 hooks 目录下的独立 hook 调用，页面传参即可。
 */
export class AssetApi {
  private readonly basePath = '/assets'

  getList(params?: AssetListParams): Promise<AssetListResult> {
    return http.get<AssetListResult>(this.basePath, params)
  }

  getDetail(id: string): Promise<AssetItem> {
    return http.get<AssetItem>(`${this.basePath}/${id}`)
  }
}

/** 单例，供 hooks 复用 */
export const assetApi = new AssetApi()

export * from './data'
