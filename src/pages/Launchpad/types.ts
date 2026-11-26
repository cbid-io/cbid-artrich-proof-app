/** 发射表单字段（受 antd Form 管理） */
export interface LaunchFormValues {
  symbol: string
  taxRate: number
  marketing: number
  dividend: number
  burn: number
  marketingAddress: string
  dividendMin: string
  initialBuy: string
  twitter: string
  website: string
  telegram: string
  debox: string
}

/** 小程序带入的规则：税率、分配、分红门槛、初始买入。符号、地址和社交链接由用户填写 */
export type LaunchRulePreset = Pick<
  LaunchFormValues,
  'taxRate' | 'marketing' | 'dividend' | 'burn' | 'dividendMin' | 'initialBuy'
>

/** 发射方式，与小程序「建池发行 / 创建代币」两个分类对应 */
export type LaunchMode = 'pool' | 'curve'

/** 去选艺术品前暂存的发射页状态，返回时原样恢复 */
export interface LaunchDraft {
  form: LaunchFormValues
  miniProgramName?: string
  launchMode?: LaunchMode
}

/** 从小程序进入发射台时，通过路由 state 带入的规则模版 */
export interface LaunchpadLocationState {
  launchForm?: LaunchRulePreset
  /** 模版来源小程序名称，用于标题下的提示 */
  miniProgramName?: string
  /** 模版对应的发射方式 */
  launchMode?: LaunchMode
  /** 选择艺术品返回时带上的整页快照，优先于规则模版 */
  launchDraft?: LaunchDraft
}

export const DEFAULT_LAUNCH_FORM_VALUES: LaunchFormValues = {
  symbol: '',
  taxRate: 3,
  marketing: 40,
  dividend: 40,
  burn: 20,
  marketingAddress: '',
  dividendMin: '',
  initialBuy: '',
  twitter: '',
  website: '',
  telegram: '',
  debox: '',
}
