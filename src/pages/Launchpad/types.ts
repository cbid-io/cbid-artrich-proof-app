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
