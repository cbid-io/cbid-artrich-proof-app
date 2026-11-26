import type { ChangeEvent } from 'react'

/** 给原生 input / AntD InputNumber 统一 spread，触发移动端数字小数键盘 */
export const DECIMAL_INPUT_MODE_PROPS = { inputMode: 'decimal' as const }

/**
 * 校验代币数量类输入：只允许数字和最多一个小数点，非法字符剔除；
 * 超过 maxDecimals 位小数时截断；非法结果（如纯符号）回退到上一个合法值。
 */
export function sanitizeDecimalInput(next: string, previous: string, maxDecimals?: number): string {
  let value = next.replace(/[^0-9.]/g, '')

  const firstDot = value.indexOf('.')
  if (firstDot !== -1) {
    value = value.slice(0, firstDot + 1) + value.slice(firstDot + 1).replace(/\./g, '')
  }

  if (maxDecimals != null && firstDot !== -1) {
    const [intPart, decPart] = value.split('.')
    value = decPart.length > maxDecimals ? `${intPart}.${decPart.slice(0, maxDecimals)}` : value
  }

  if (value === '.' || (value !== '' && Number.isNaN(Number(value)))) return previous
  return value
}

/**
 * 封装一个通用的代币数量输入 onChange 处理器：过滤非法字符后写入 state。
 * currentValue 传入当前 state 值（组件每次渲染都会重新创建 handler，天然拿到最新值）。
 */
export function createDecimalInputChangeHandler(
  currentValue: string,
  setValue: (v: string) => void,
  maxDecimals?: number,
): (e: ChangeEvent<HTMLInputElement>) => void {
  return (e) => {
    setValue(sanitizeDecimalInput(e.target.value, currentValue, maxDecimals))
  }
}
