import { useTranslation } from 'react-i18next'
import { Button, Form, Input, Slider, Tooltip } from 'antd'
import type { FormInstance } from 'antd'
import { QuestionCircleOutlined, RocketOutlined } from '@ant-design/icons'
import { ConnectWallet } from '@/components/ConnectWallet'
import { DECIMAL_INPUT_MODE_PROPS, sanitizeDecimalInput } from '@/utils/numericInput'
import { MAX_DEADLINE_DAYS, WEIGHT_MAX } from '@/pages/Launchpad/utils/launchParams'
import type { LaunchFormValues } from '@/pages/Launchpad/types'
import styles from '../../index.module.css'

const ALLOC_KEYS = ['marketing', 'dividend', 'burn'] as const
type AllocKey = (typeof ALLOC_KEYS)[number]

interface LaunchConfigFormProps {
  form: FormInstance<LaunchFormValues>
  defaultValues: LaunchFormValues
  /** 已绑定 NFT 时符号取自链上名称，禁止手改 */
  symbolLocked: boolean
  account: string | null | undefined
  allocTotal: number
  allocValid: boolean
  allocSummaryText: string
  allocValues: Record<AllocKey, number>
  raiseToPoolText: string
  deadlineText: string
  launching: boolean
  onFinish: (values: LaunchFormValues) => void
  onClear: () => void
}

/** 右栏：募资参数（供应量、目标、期限、入池比例、权重、种子资金） */
export function LaunchConfigForm({
  form,
  defaultValues,
  symbolLocked,
  account,
  allocTotal,
  allocValid,
  allocSummaryText,
  allocValues,
  raiseToPoolText,
  deadlineText,
  launching,
  onFinish,
  onClear,
}: LaunchConfigFormProps) {
  const { t } = useTranslation()

  const allocRows = (
    [
      { key: 'marketing', name: 'marketingBps' },
      { key: 'dividend', name: 'dividendBps' },
      { key: 'burn', name: 'burnBps' },
    ] as const
  ).map((row) => ({
    ...row,
    label: t(`launchpad.alloc.${row.key}`),
    tip: t(`launchpad.alloc.${row.key}Tip`),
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

      <Form.Item
        name="supply"
        label={
          <>
            {t('launchpad.supply')}
            <span className={styles.labelHint}>{t('launchpad.supplyHint')}</span>
          </>
        }
        getValueFromEvent={(e) => sanitizeDecimalInput(e.target.value, form.getFieldValue('supply') ?? '', 18)}
      >
        <Input size="large" placeholder={t('launchpad.supplyPlaceholder')} {...DECIMAL_INPUT_MODE_PROPS} />
      </Form.Item>

      <Form.Item
        name="icoTokens"
        label={t('launchpad.icoTokens')}
        getValueFromEvent={(e) =>
          sanitizeDecimalInput(e.target.value, form.getFieldValue('icoTokens') ?? '', 18)
        }
      >
        <Input size="large" placeholder={t('launchpad.icoTokensPlaceholder')} {...DECIMAL_INPUT_MODE_PROPS} />
      </Form.Item>

      <Form.Item
        name="poolTokens"
        label={t('launchpad.poolTokens')}
        getValueFromEvent={(e) =>
          sanitizeDecimalInput(e.target.value, form.getFieldValue('poolTokens') ?? '', 18)
        }
      >
        <Input size="large" placeholder={t('launchpad.poolTokensPlaceholder')} {...DECIMAL_INPUT_MODE_PROPS} />
      </Form.Item>

      <Form.Item
        name="target"
        label={t('launchpad.target')}
        getValueFromEvent={(e) => sanitizeDecimalInput(e.target.value, form.getFieldValue('target') ?? '', 18)}
      >
        <Input size="large" placeholder={t('launchpad.targetPlaceholder')} {...DECIMAL_INPUT_MODE_PROPS} />
      </Form.Item>

      <div className={styles.field}>
        <label className={styles.label}>
          {t('launchpad.deadline')}
          <span className={styles.labelValue}>{deadlineText}</span>
        </label>
        <Form.Item name="deadlineDays" noStyle>
          <Slider min={1} max={MAX_DEADLINE_DAYS} step={1} marks={{ 1: '1', 30: '30' }} />
        </Form.Item>
      </div>

      <div className={styles.field}>
        <label className={styles.label}>
          {t('launchpad.raiseToPool')}
          <span className={styles.labelValue}>{raiseToPoolText}</span>
        </label>
        <Form.Item name="raiseToPoolBps" noStyle>
          <Slider
            min={1}
            max={9999}
            step={1}
            tooltip={{ formatter: (value) => `${value} bps` }}
          />
        </Form.Item>
      </div>

      <div className={styles.field}>
        <label className={styles.label}>
          {t('launchpad.allocTitle')}
          <span className={`${styles.total} ${allocValid ? styles.totalOk : styles.totalBad}`}>
            {allocSummaryText}
          </span>
        </label>
        <div className={styles.allocList}>
          {allocRows.map((row) => {
            const rowMax = WEIGHT_MAX - (allocTotal - allocValues[row.key])
            return (
              <div key={row.key} className={styles.allocRow}>
                <span className={styles.allocLabel}>
                  {row.label}
                  <Tooltip title={row.tip}>
                    <QuestionCircleOutlined className={styles.allocTipIcon} />
                  </Tooltip>
                </span>
                <Form.Item
                  name={row.name}
                  noStyle
                  normalize={(value: number) => Math.min(value, Math.max(rowMax, 0))}
                >
                  <Slider
                    className={styles.allocSlider}
                    min={0}
                    max={WEIGHT_MAX}
                    step={1}
                    tooltip={{ formatter: (value) => `${value} bps` }}
                  />
                </Form.Item>
                <span className={styles.allocValue}>{allocValues[row.key]}</span>
              </div>
            )
          })}
        </div>
      </div>

      <Form.Item
        name="creatorSeed"
        label={
          <>
            {t('launchpad.creatorSeed')}
            <span className={styles.labelHint}>{t('launchpad.creatorSeedHint')}</span>
          </>
        }
        getValueFromEvent={(e) =>
          sanitizeDecimalInput(e.target.value, form.getFieldValue('creatorSeed') ?? '', 18)
        }
      >
        <Input size="large" placeholder={t('launchpad.creatorSeedPlaceholder')} {...DECIMAL_INPUT_MODE_PROPS} />
      </Form.Item>

      <Form.Item
        name="meta"
        label={
          <>
            {t('launchpad.meta')}
            <span className={styles.labelHint}>{t('launchpad.metaHint')}</span>
          </>
        }
      >
        <Input size="large" placeholder={t('launchpad.metaPlaceholder')} />
      </Form.Item>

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
