/** 发射表单字段（受 antd Form 管理） */
export interface LaunchFormValues {
  symbol: string
  meta: string
  /** 总供应量，人类可读枚数 */
  supply: string
  /** 买家份额 */
  icoTokens: string
  /** 入池代币 */
  poolTokens: string
  /** 募资目标，BNB */
  target: string
  /** 募资天数，1–30 */
  deadlineDays: number
  /** 募资入池比例，1–9999 bps */
  raiseToPoolBps: number
  marketingBps: number
  dividendBps: number
  burnBps: number
  /** 创建者种子资金，BNB */
  creatorSeed: string
}

/** 小程序带入的募资规则。符号和元数据由用户填写 */
export type LaunchRulePreset = Pick<
  LaunchFormValues,
  | 'supply'
  | 'icoTokens'
  | 'poolTokens'
  | 'target'
  | 'deadlineDays'
  | 'raiseToPoolBps'
  | 'marketingBps'
  | 'dividendBps'
  | 'burnBps'
  | 'creatorSeed'
>

/** 去选艺术品前暂存的发射页状态，返回时原样恢复 */
export interface LaunchDraft {
  form: LaunchFormValues
  miniProgramName?: string
}

/** 从小程序进入发射台时，通过路由 state 带入的规则模版 */
export interface LaunchpadLocationState {
  launchForm?: LaunchRulePreset
  /** 模版来源小程序名称，用于标题下的提示 */
  miniProgramName?: string
  /** 选择艺术品返回时带上的整页快照，优先于规则模版 */
  launchDraft?: LaunchDraft
}

export const DEFAULT_LAUNCH_FORM_VALUES: LaunchFormValues = {
  symbol: '',
  meta: '',
  supply: '1000000000',
  icoTokens: '500000000',
  poolTokens: '400000000',
  target: '1',
  deadlineDays: 7,
  raiseToPoolBps: 8000,
  marketingBps: 200,
  dividendBps: 200,
  burnBps: 100,
  creatorSeed: '0.1',
}
