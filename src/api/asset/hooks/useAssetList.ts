import { useCallback } from 'react'
import { useAsyncCallback } from '@/hooks/useAsyncCallback'
import { assetApi, type AssetListParams, type AssetListResult } from '@/api/asset'

/** 获取资产列表 */
export function useAssetList() {
  const fn = useCallback(
    (params?: AssetListParams): Promise<AssetListResult> =>
      assetApi.getList(params),
    [],
  )

  return useAsyncCallback(fn)
}
