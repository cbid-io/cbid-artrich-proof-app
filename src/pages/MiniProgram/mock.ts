import type { LaunchRulePreset } from '@/pages/Launchpad/types'

export interface MiniProgramItem {
  id: string
  hot: boolean
  coverName: string
  coverTagline: string
  coverSlogan: string
  title: string
  description: string
  /** 点进发射台时带入的规则模版 */
  launch: LaunchRulePreset
}

/** 小程序列表本地数据，后续再换接口 */
export const MINI_PROGRAMS: MiniProgramItem[] = [
  {
    id: 'corla-mint',
    hot: true,
    coverName: 'sincerity',
    coverTagline: 'THE NATURAL CHOICE',
    coverSlogan: 'CREATE / MINT / LAUNCH',
    title: 'Sincerity Mint 发射台',
    description: '基于 Flap 的 BNB Chain 社区代币发射台，支持创建代币、Mint 认购与募资发射。',
    launch: {
      taxRate: 3,
      marketing: 40,
      dividend: 40,
      burn: 20,
      dividendMin: '1000',
      initialBuy: '0.1',
    },
  },
]
