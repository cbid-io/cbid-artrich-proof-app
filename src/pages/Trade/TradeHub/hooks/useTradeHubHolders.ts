import { useCallback, useState } from 'react'
import { symbolApi } from '@/api/symbol'

export interface TradeHubHolder {
  address: string
  balance: number
  pct: number
}

const DEFAULT_PAGE_SIZE = 20

function toNumber(value?: number | string | null): number {
  if (value == null || value === '') return 0
  const n = Number(value)
  return Number.isFinite(n) ? n : 0
}

/** 持币地址列表：按 token 调用服务端分页接口 */
export function useTradeHubHolders(pageSize = DEFAULT_PAGE_SIZE) {
  const [holderList, setHolderList] = useState<TradeHubHolder[]>([])
  const [holderLoading, setHolderLoading] = useState(false)

  const loadHolders = useCallback(
    async (token: string, opts?: { silent?: boolean }) => {
      if (!token) {
        setHolderList([])
        return
      }
      // 静默刷新：保留旧列表、不切 loading，成功后原位替换
      if (!opts?.silent) {
        setHolderLoading(true)
        setHolderList([])
      }
      try {
        const result = await symbolApi.queryHolder({
          token,
          pageIndex: 1,
          pageSize,
        })
        setHolderList(
          (result ?? []).map((item) => ({
            address: item.trader || '',
            balance: toNumber(item.balance),
            pct: toNumber(item.pct),
          })),
        )
      } finally {
        if (!opts?.silent) setHolderLoading(false)
      }
    },
    [pageSize],
  )

  return { holderList, setHolderList, holderLoading, loadHolders }
}
