import type { MouseEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { App } from 'antd'
import { CheckOutlined, CopyOutlined } from '@ant-design/icons'
import { useCopy } from '@/hooks/useCopy'
import styles from './index.module.css'

interface CopyButtonProps {
  /** 要复制的内容 */
  text: string
  /** 由调用方传入其原有样式类，保证视觉逐像素不变 */
  className?: string
  disabled?: boolean
  /** 无障碍标签，默认「复制地址」 */
  ariaLabel?: string
  /** 复制成功提示，默认 common.copied */
  successMessage?: string
  /** 复制失败提示，默认 common.copyFailed */
  errorMessage?: string
  /** 行内按钮场景点击不冒泡（默认 true） */
  stopPropagation?: boolean
}

/** 统一的复制按钮：图标形态，复制成功后临时切换为对号并弹轻提示 */
export function CopyButton({
  text,
  className,
  disabled,
  ariaLabel,
  successMessage,
  errorMessage,
  stopPropagation = true,
}: CopyButtonProps) {
  const { t } = useTranslation()
  const { message } = App.useApp()
  const { copied, copy } = useCopy()

  const onClick = async (e: MouseEvent<HTMLButtonElement>) => {
    if (stopPropagation) e.stopPropagation()
    const ok = await copy(text)
    if (ok) {
      message.success(successMessage ?? t('common.copied'))
    } else {
      message.error(errorMessage ?? t('common.copyFailed'))
    }
  }

  return (
    <button
      type="button"
      className={`${className ?? ''} ${copied ? styles.copied : ''}`.trim()}
      disabled={disabled || !text}
      aria-label={ariaLabel ?? t('wallet.copyAddress')}
      onClick={onClick}
    >
      {copied ? <CheckOutlined /> : <CopyOutlined />}
    </button>
  )
}
