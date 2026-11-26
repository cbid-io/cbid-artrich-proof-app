import { type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { App, ConfigProvider, theme } from 'antd'
import zhCN from 'antd/locale/zh_CN'
import zhTW from 'antd/locale/zh_TW'
import enUS from 'antd/locale/en_US'

/** i18n 语言 -> antd locale（键与 antd locale 导入变量名一致） */
const ANTD_LOCALES: Record<string, typeof enUS> = {
  en_US: enUS,
  zh_CN: zhCN,
  zh_TW: zhTW,
}

/** 鎏金主色 */
const GOLD = '#d9b25f'

/**
 * antd 全局配置：固定暗色 + 鎏金主题，呼应 CHAI 东方艺术调性；
 * 跟随 i18n 的语言；提供 App 上下文（message/modal 等）。
 */
export function AntdProvider({ children }: { children: ReactNode }) {
  const { i18n } = useTranslation()

  const locale = ANTD_LOCALES[i18n.resolvedLanguage ?? 'en_US'] ?? enUS

  const antdTheme = {
    algorithm: theme.darkAlgorithm,
    token: {
      colorPrimary: GOLD,
      colorInfo: GOLD,
      colorLink: GOLD,
      colorSuccess: '#34c77b',
      colorError: '#e5484d',
      colorBgBase: '#0b0a0c',
      colorBgContainer: '#17151a',
      colorBgElevated: '#1c1920',
      colorBorder: '#2a262c',
      colorBorderSecondary: '#241f26',
      colorText: '#e9e3d7',
      colorTextSecondary: '#a8a29b',
      borderRadius: 12,
      fontFamily:
        "'Poppins', system-ui, 'PingFang SC', 'Microsoft YaHei', sans-serif",
    },
    components: {
      Card: { colorBgContainer: '#17151a' },
      Menu: {
        itemBg: 'transparent',
        itemSelectedBg: 'rgba(217, 178, 95, 0.12)',
        itemSelectedColor: GOLD,
        itemHoverColor: '#f4efe6',
        itemColor: '#a8a29b',
      },
      Table: {
        headerBg: '#141216',
        headerColor: '#a8a29b',
        rowHoverBg: '#1d1a20',
        colorBgContainer: 'transparent',
      },
      Segmented: { itemSelectedBg: 'rgba(217, 178, 95, 0.16)' },
      Statistic: { colorTextDescription: '#6f6a63' },
    },
  }

  return (
    <ConfigProvider locale={locale} theme={antdTheme}>
      <App>{children}</App>
    </ConfigProvider>
  )
}
