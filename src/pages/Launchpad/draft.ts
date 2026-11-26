import type { LaunchDraft } from '@/pages/Launchpad/types'

/** 从路由 state 取出选艺术品时暂存的发射配置 */
export function readLaunchDraft(state: unknown): LaunchDraft | undefined {
  if (!state || typeof state !== 'object') return undefined
  const draft = (state as { launchDraft?: LaunchDraft }).launchDraft
  if (!draft?.form) return undefined
  return draft
}

/** 跳转时继续携带暂存配置；没有暂存则不附加 state */
export function launchDraftNavigate(draft: LaunchDraft | undefined) {
  return draft ? { state: { launchDraft: draft } } : undefined
}
