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
      supply: '1000000000',
      icoTokens: '600000000',
      poolTokens: '300000000',
      target: '1',
      deadlineDays: 7,
      raiseToPoolBps: 8000,
      marketingBps: 150,
      dividendBps: 100,
      burnBps: 50,
      creatorSeed: '0.2',
    },
  },
  {
    id: 'scroll-pool',
    kind: 'pool',
    launch: {
      supply: '1000000000',
      icoTokens: '500000000',
      poolTokens: '400000000',
      target: '2',
      deadlineDays: 14,
      raiseToPoolBps: 7000,
      marketingBps: 200,
      dividendBps: 200,
      burnBps: 100,
      creatorSeed: '0.15',
    },
  },
  {
    id: 'lot-pool',
    kind: 'pool',
    launch: {
      supply: '1000000000',
      icoTokens: '450000000',
      poolTokens: '450000000',
      target: '3',
      deadlineDays: 21,
      raiseToPoolBps: 6000,
      marketingBps: 100,
      dividendBps: 100,
      burnBps: 300,
      creatorSeed: '0.3',
    },
  },
]
