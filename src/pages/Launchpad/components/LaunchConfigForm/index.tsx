import { useTranslation } from 'react-i18next'
import { Button, Form, Input, Slider, Tooltip } from 'antd'
import type { FormInstance } from 'antd'
import type { Rule } from 'antd/es/form'
import { QuestionCircleOutlined, RocketOutlined } from '@ant-design/icons'
import { ConnectWallet } from '@/components/ConnectWallet'
import { DECIMAL_INPUT_MODE_PROPS, sanitizeDecimalInput } from '@/utils/numericInput'
import type { LaunchFormValues } from '@/pages/Launchpad/types'
import styles from '../../index.module.css'

const SOCIAL_FIELDS = ['twitter', 'website', 'telegram', 'debox'] as const
const ALLOC_KEYS = ['marketing', 'dividend', 'burn'] as const
type AllocKey = (typeof ALLOC_KEYS)[number]

interface LaunchConfigFormProps {
  form: FormInstance<LaunchFormValues>
  defaultValues: LaunchFormValues
  /** 已绑定 NFT 时符号取自链上名称，禁止手改 */
  symbolLocked: boolean
  account: string | null | undefined
  taxRate: number
  allocTotal: number
  allocValid: boolean
  allocValues: Record<AllocKey, number>
  maxInitialBuy: number | null
  marketingAddressRules: Rule[]
  dividendMinRules: Rule[]
  initialBuyRules: Rule[]
  launching: boolean
  onFinish: (values: LaunchFormValues) => void
  onClear: () => void
}

/** 右栏：代币配置表单（税率/分配/营销地址/分红下限/初始买入/社交链接） */
export function LaunchConfigForm({
  form,
  defaultValues,
  symbolLocked,
  account,
  taxRate,
  allocTotal,
  allocValid,
  allocValues,
  maxInitialBuy,
  marketingAddressRules,
  dividendMinRules,
  initialBuyRules,
  launching,
  onFinish,
  onClear,
}: LaunchConfigFormProps) {
  const { t } = useTranslation()

  const allocRows: { key: AllocKey; label: string; tip: string }[] = ALLOC_KEYS.map((key) => ({
    key,
    label: t(`launchpad.alloc.${key}`),
    tip: t(`launchpad.alloc.${key}Tip`),
  }))

  return (
    <Form form={form} layout="vertical" requiredMark initialValues={defaultValues} onFinish={onFinish}>
      <Form.Item
        name="symbol"
        label={
          <>
            {t('launchpad.tokenSymbol')}
            {symbolLocked ? (
              <Tooltip title={t('launchpad.tokenSymbolTip')}>
                <QuestionCircleOutlined className={styles.allocTipIcon} />
              </Tooltip>
            ) : null}
          </>
        }
        rules={[{ required: true, message: t('launchpad.msg.symbolRequired') }]}
      >
        <Input
          size="large"
          disabled={symbolLocked}
          placeholder={t('launchpad.tokenSymbolPlaceholder')}
        />
      </Form.Item>

      <div className={styles.field}>
        <label className={styles.label}>
          {t('launchpad.taxRate')}
          <span className={styles.labelValue}>{taxRate}%</span>
        </label>
        <Form.Item name="taxRate" noStyle>
          <Slider
            min={1}
            max={10}
            step={1}
            marks={{ 1: '1%', 10: '10%' }}
            tooltip={{ formatter: (v) => `${v}%` }}
          />
        </Form.Item>
      </div>

      <div className={styles.field}>
        <label className={styles.label}>
          {t('launchpad.allocTitle')}
          <span className={`${styles.total} ${allocValid ? styles.totalOk : styles.totalBad}`}>
            {t('launchpad.allocTotal')} {allocTotal}% / 100%
          </span>
        </label>
        <div className={styles.allocList}>
          {allocRows.map((row) => {
            const rowMax = 100 - (allocTotal - allocValues[row.key])
            return (
              <div key={row.key} className={styles.allocRow}>
                <span className={styles.allocLabel}>
                  {row.label}
                  <Tooltip title={row.tip}>
                    <QuestionCircleOutlined className={styles.allocTipIcon} />
                  </Tooltip>
                </span>
                <Form.Item
                  name={row.key}
                  noStyle
                  normalize={(value: number) => Math.min(value, rowMax)}
                >
                  <Slider
                    className={styles.allocSlider}
                    min={0}
                    max={100}
                    step={1}
                    tooltip={{ formatter: (v) => `${v}%` }}
                  />
                </Form.Item>
                <span className={styles.allocValue}>{allocValues[row.key]}%</span>
              </div>
            )
          })}
        </div>
      </div>

      <Form.Item
        name="marketingAddress"
        label={
          <>
            {t('launchpad.marketingAddress')}
            <span className={styles.labelHint}>{t('launchpad.marketingAddressHint')}</span>
          </>
        }
        rules={marketingAddressRules}
      >
        <Input size="large" placeholder={t('launchpad.marketingAddressPlaceholder')} />
      </Form.Item>

      <Form.Item
        name="dividendMin"
        label={
          <>
            {t('launchpad.dividendMin')}
            <span className={styles.labelHint}>{t('launchpad.dividendMinHint')}</span>
          </>
        }
        rules={dividendMinRules}
        getValueFromEvent={(e) =>
          sanitizeDecimalInput(e.target.value, form.getFieldValue('dividendMin') ?? '', 18)
        }
      >
        <Input
          size="large"
          placeholder={t('launchpad.dividendMinPlaceholder')}
          {...DECIMAL_INPUT_MODE_PROPS}
        />
      </Form.Item>

      <Form.Item
        name="initialBuy"
        label={t('launchpad.initialBuy')}
        required
        rules={initialBuyRules}
        getValueFromEvent={(e) =>
          sanitizeDecimalInput(e.target.value, form.getFieldValue('initialBuy') ?? '', 18)
        }
      >
        <Input
          size="large"
          placeholder={
            maxInitialBuy != null
              ? t('launchpad.initialBuyMax', { max: maxInitialBuy })
              : t('launchpad.initialBuyPlaceholder')
          }
          {...DECIMAL_INPUT_MODE_PROPS}
        />
      </Form.Item>

      {SOCIAL_FIELDS.map((key) => (
        <Form.Item key={key} name={key} label={t(`launchpad.social.${key}`)}>
          <Input size="large" placeholder={t(`launchpad.social.${key}Placeholder`)} />
        </Form.Item>
      ))}

      <div className={styles.actionRow}>
        <button type="button" className={styles.clearBtn} onClick={onClear}>
          {t('launchpad.clearInfo')}
        </button>
        {account ? (
          <Button
            type="primary"
            size="large"
            htmlType="submit"
            loading={launching}
            icon={<RocketOutlined />}
            className={styles.launchBtn}
          >
            {t('launchpad.launchNow')}
          </Button>
        ) : (
          <div className={styles.launchBtn}>
            <ConnectWallet />
          </div>
        )}
      </div>
    </Form>
  )
}
