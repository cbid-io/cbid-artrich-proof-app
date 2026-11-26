import type { LaunchRulePreset } from '@/pages/Launchpad/types'

/** 创建代币走内盘发射，建池发行直接入池 */
export type MiniProgramKind = 'token' | 'pool'

export interface MiniProgramItem {
  id: string
  kind: MiniProgramKind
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
    id: 'kiln-porcelain',
    kind: 'token',
    coverName: 'kiln',
    coverTagline: 'PORCELAIN ON CHAIN',
    coverSlogan: 'CREATE / MINT / LAUNCH',
    title: 'Kiln 瓷器发射台',
    description: '面向白釉、青花、粉彩等瓷器藏品的内盘发射模版，压低营销分成，把更多税费留给持有分红与销毁。',
    launch: {
      taxRate: 2,
      marketing: 15,
      dividend: 55,
      burn: 30,
      dividendMin: '200',
      initialBuy: '0.05',
    },
  },
  {
    id: 'ink-painting',
    kind: 'token',
    coverName: 'ink',
    coverTagline: 'INK AND COLOR',
    coverSlogan: 'CREATE / MINT / LAUNCH',
    title: 'Ink 书画发射台',
    description: '面向书画手卷、立轴与册页的内盘发射模版，兼顾流通与收藏，适合单件书画上链后发行。',
    launch: {
      taxRate: 4,
      marketing: 20,
      dividend: 50,
      burn: 30,
      dividendMin: '500',
      initialBuy: '0.08',
    },
  },
  {
    id: 'sincerity-mint',
    kind: 'token',
    coverName: 'sincerity',
    coverTagline: 'THE NATURAL CHOICE',
    coverSlogan: 'CREATE / MINT / LAUNCH',
    title: 'Sincerity Mint 发射台',
    description: '社区向的内盘代币发射模版，营销与分红均分，适合先在内盘完成创建和认购。',
    launch: {
      taxRate: 3,
      marketing: 40,
      dividend: 40,
      burn: 20,
      dividendMin: '1000',
      initialBuy: '0.1',
    },
  },
  {
    id: 'celadon-pool',
    kind: 'pool',
    coverName: 'celadon',
    coverTagline: 'PORCELAIN POOL',
    coverSlogan: 'CREATE / POOL / TRADE',
    title: 'Celadon 瓷器建池',
    description: '瓷器藏品直接入池的发行模版，提高营销流动性占比，适合上线后立刻开始交易。',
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
    coverName: 'scroll',
    coverTagline: 'PAINTING POOL',
    coverSlogan: 'CREATE / POOL / TRADE',
    title: 'Scroll 书画建池',
    description: '书画藏品直接入池的发行模版，分红与营销并重，适合手卷和立轴对外流通。',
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
    coverName: 'lot',
    coverTagline: 'AUCTION POOL',
    coverSlogan: 'CREATE / POOL / TRADE',
    title: 'Lot 拍卖建池',
    description: '拍品直接入池的发行模版，提高销毁比例，适合单件高价值艺术品完成拍卖后发行。',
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
