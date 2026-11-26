import type { SymbolItem } from '@/api/symbol'

/** 排行榜页会话缓存（模块级，跨路由卸载保留） */
export interface LeaderboardListCache {
  list: SymbolItem[]
  /** 从二级（交易详情）返回时为 true，一级页应跳过重新拉取 */
  preserveOnReturn: boolean
}

let cache: LeaderboardListCache | null = null

export function getLeaderboardListCache(): LeaderboardListCache | null {
  return cache
}

export function setLeaderboardListCache(next: LeaderboardListCache): void {
  cache = next
}

/** 离开一级菜单时：标记需软刷新（榜单本身最多约 20 条） */
export function trimLeaderboardListCache(): void {
  if (!cache) return
  cache = {
    ...cache,
    preserveOnReturn: false,
  }
}

/** 进入交易详情前：完整保留，并标记返回时不刷新 */
export function markLeaderboardListPreserveOnReturn(): void {
  if (!cache) return
  cache = { ...cache, preserveOnReturn: true }
}

/** 消费 preserve 标记（读一次后清掉，避免下次误跳过刷新） */
export function consumeLeaderboardListPreserveFlag(): boolean {
  if (!cache?.preserveOnReturn) return false
  cache = { ...cache, preserveOnReturn: false }
  return true
}
