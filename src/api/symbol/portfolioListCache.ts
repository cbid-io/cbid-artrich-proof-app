import type { SymbolHoldingsItem, SymbolItem } from '@/api/symbol'

export type PortfolioTab = 'holdings' | 'launched'

/** 我的资产页会话缓存（模块级，跨路由卸载保留） */
export interface PortfolioListCache {
  account: string
  tab: PortfolioTab
  holdings: SymbolHoldingsItem[]
  launched: SymbolItem[]
  /** 从二级（交易详情）返回时为 true，一级页应跳过重新拉取 */
  preserveOnReturn: boolean
}

let cache: PortfolioListCache | null = null

export function getPortfolioListCache(): PortfolioListCache | null {
  return cache
}

export function setPortfolioListCache(next: PortfolioListCache): void {
  cache = next
}

/** 离开一级菜单时：取消返回保留标记 */
export function trimPortfolioListCache(): void {
  if (!cache) return
  cache = {
    ...cache,
    preserveOnReturn: false,
  }
}

/** 进入交易详情前：完整保留，并标记返回时不刷新 */
export function markPortfolioListPreserveOnReturn(): void {
  if (!cache) return
  cache = { ...cache, preserveOnReturn: true }
}

/** 消费 preserve 标记（读一次后清掉，避免下次误跳过刷新） */
export function consumePortfolioListPreserveFlag(): boolean {
  if (!cache?.preserveOnReturn) return false
  cache = { ...cache, preserveOnReturn: false }
  return true
}
