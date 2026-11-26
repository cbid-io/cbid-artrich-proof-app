import { useCallback } from 'react'
import { useAsyncCallback } from '@/hooks/useAsyncCallback'
import { assetApi, type AssetItem } from '@/api/asset'

/** 获取单个资产详情 */
export function useAssetDetail() {
  const fn = useCallback(
    (id: string): Promise<AssetItem> => assetApi.getDetail(id),
    [],
  )

  return useAsyncCallback(fn)
}
