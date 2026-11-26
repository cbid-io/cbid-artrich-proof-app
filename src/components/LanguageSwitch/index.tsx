import { useTranslation } from 'react-i18next'
import { Select } from 'antd'
import { GlobalOutlined } from '@ant-design/icons'
import { SUPPORTED_LANGUAGES } from '@/i18n'
import styles from './index.module.css'

/** 语言切换下拉框（antd Select） */
export function LanguageSwitch() {
  const { i18n } = useTranslation()

  return (
    <Select
      className={styles.root}
      value={i18n.resolvedLanguage}
      onChange={(value) => i18n.changeLanguage(value)}
      variant="borderless"
      suffixIcon={<GlobalOutlined />}
      popupMatchSelectWidth={false}
      aria-label="language"
      options={SUPPORTED_LANGUAGES.map((lang) => ({
        value: lang.code,
        label: lang.label,
      }))}
    />
  )
}
