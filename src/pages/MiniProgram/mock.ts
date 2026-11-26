import type { LaunchRulePreset } from '@/pages/Launchpad/types'

/** 小程序只保留建池发行、直接入池 */
export type MiniProgramKind = 'pool'

export interface MiniProgramItem {
  id: string
  kind: MiniProgramKind
  /** 点进发射台时带入的规则模版 */
  launch: LaunchRulePreset
}

/** 小程序列表本地数据，后续再换接口 */
export const MINI_PROGRAMS: MiniProgramItem[] = [
  {
    id: 'celadon-pool',
    kind: 'pool',
    launch: {
      taxRate: 1,
      marketing: 50,
      dividend: 30,
      burn: 20,
      dividendMin: '100',
      initialBuy: '0.2',
    },
  },
  {
    id: 'scroll-pool',
    kind: 'pool',
    launch: {
      taxRate: 3,
      marketing: 35,
      dividend: 45,
      burn: 20,
      dividendMin: '300',
      initialBuy: '0.15',
    },
  },
  {
    id: 'lot-pool',
    kind: 'pool',
    launch: {
      taxRate: 5,
      marketing: 25,
      dividend: 25,
      burn: 50,
      dividendMin: '800',
      initialBuy: '0.3',
    },
  },
]
