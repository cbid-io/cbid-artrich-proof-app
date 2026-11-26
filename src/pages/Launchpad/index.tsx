import { useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Form, Select } from 'antd'
import { RightOutlined } from '@ant-design/icons'
import type { Rule } from 'antd/es/form'
import { ROUTE_PATHS } from '@/router/routes'
import { isValidAddress } from '@/utils/format'
import { useWallet } from '@/wallet/useWallet'
import {
  DEFAULT_LAUNCH_FORM_VALUES,
  type LaunchFormValues,
  type LaunchMode,
  type LaunchpadLocationState,
} from '@/pages/Launchpad/types'
import { useArtworkDetail } from '@/pages/Launchpad/hooks/useArtworkDetail'
import { useLaunchSymbol } from '@/pages/Launchpad/hooks/useLaunchSymbol'
import { useMaxInitialBuy } from '@/pages/Launchpad/hooks/useMaxInitialBuy'
import { useLaunchSubmit } from '@/pages/Launchpad/hooks/useLaunchSubmit'
import { ArtworkPreview } from '@/pages/Launchpad/components/ArtworkPreview'
import { LaunchConfigForm } from '@/pages/Launchpad/components/LaunchConfigForm'
import styles from './index.module.css'

/** 发射台：选择艺术品并配置、发射一枚绑定该艺术品的 RWA 代币 */
export function Launchpad() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const location = useLocation()
  const [form] = Form.useForm<LaunchFormValues>()
  const [cleared, setCleared] = useState(false)
  const locationState = location.state as LaunchpadLocationState | null
  const launchDraft = locationState?.launchDraft
  const carriedLaunchMode = launchDraft?.launchMode ?? locationState?.launchMode
  const [launchMode, setLaunchMode] = useState<LaunchMode | undefined>(carriedLaunchMode)
  const launchModeOptions = useMemo(
    () => [
      { value: 'pool' as const, label: `${t('miniProgram.pool')} · ${t('miniProgram.poolBadge')}` },
      { value: 'curve' as const, label: `${t('miniProgram.token')} · ${t('miniProgram.tokenBadge')}` },
    ],
    [t],
  )
  const launchPreset = launchDraft ? undefined : locationState?.launchForm
  const templateHint = useMemo(() => {
    const name = (launchDraft?.miniProgramName ?? locationState?.miniProgramName)?.trim()
    return name ? t('launchpad.usingMiniProgram', { name }) : ''
  }, [launchDraft?.miniProgramName, locationState?.miniProgramName, t])
  const defaultValues = useMemo(
    () =>
      launchDraft
        ? { ...DEFAULT_LAUNCH_FORM_VALUES, ...launchDraft.form }
        : { ...DEFAULT_LAUNCH_FORM_VALUES, ...launchPreset },
    [launchDraft, launchPreset],
  )
  const { nftContract: nftContractParam, nftId: nftIdParam } = useParams()
  // 路由参数里的 NFT 信息（'-' / '0' 为占位，视为空）
  const routeNftContract =
    nftContractParam && nftContractParam !== '-' ? decodeURIComponent(nftContractParam) : ''
  const routeNftTokenId = nftIdParam && nftIdParam !== '0' ? nftIdParam : ''
  const hasNft = !!routeNftContract && !!routeNftTokenId

  const { account, isCorrectNetwork, switchNetwork } = useWallet()
  const { loading, artwork } = useArtworkDetail(routeNftContract, routeNftTokenId)
  useLaunchSymbol(form, routeNftContract, routeNftTokenId, !launchDraft && !cleared)

  // 监听关键字段以驱动联动（税费分配总和、可买入上限、动态必填规则）
  const taxRate = Form.useWatch('taxRate', form) ?? defaultValues.taxRate
  const marketing = Form.useWatch('marketing', form) ?? defaultValues.marketing
  const dividend = Form.useWatch('dividend', form) ?? defaultValues.dividend
  const burn = Form.useWatch('burn', form) ?? defaultValues.burn

  const allocTotal = marketing + dividend + burn
  const allocValid = allocTotal === 100

  useEffect(() => {
    setLaunchMode(carriedLaunchMode)
  }, [carriedLaunchMode])

  useEffect(() => {
    if (launchDraft) {
      form.setFieldsValue(launchDraft.form)
      return
    }
    if (!launchPreset) return
    form.setFieldsValue({ ...launchPreset, marketingAddress: '' })
  }, [form, launchDraft, launchPreset])

  // 未使用小程序模版、也不是从选艺术品返回时，营销地址默认填入连接的钱包
  useEffect(() => {
    if (launchDraft || launchPreset || cleared) return
    if (account && !form.getFieldValue('marketingAddress')) {
      form.setFieldValue('marketingAddress', account)
    }
  }, [account, form, cleared, launchDraft, launchPreset])

  const maxInitialBuy = useMaxInitialBuy({ allocValid, taxRate, marketing, burn, dividend })
  const { onFinish, launching } = useLaunchSubmit({
    form,
    artwork,
    routeNftContract,
    routeNftTokenId,
    allocValid,
    account,
    isCorrectNetwork,
    switchNetwork,
    taxRate,
    marketing,
    burn,
    dividend,
    onSuccess: () => navigate(ROUTE_PATHS.LAUNCHPAD),
  })

  const clearLaunchInfo = () => {
    setCleared(true)
    setLaunchMode(undefined)
    form.setFields(
      (Object.keys(DEFAULT_LAUNCH_FORM_VALUES) as (keyof LaunchFormValues)[]).map((name) => ({
        name,
        value: DEFAULT_LAUNCH_FORM_VALUES[name],
        errors: [],
      })),
    )
    const path = hasNft
      ? `${ROUTE_PATHS.LAUNCHPAD}/${encodeURIComponent(routeNftContract)}/${routeNftTokenId}`
      : ROUTE_PATHS.LAUNCHPAD
    navigate(path, { replace: true, state: null })
  }

  const keepLaunchDraft = () => ({
    launchDraft: {
      form: { ...defaultValues, ...form.getFieldsValue(true) },
      miniProgramName: (launchDraft?.miniProgramName ?? locationState?.miniProgramName)?.trim(),
      launchMode,
    },
  })

  const goSelectArtwork = () => {
    navigate(ROUTE_PATHS.LIBRARY, { state: keepLaunchDraft() })
  }

  const clearArtwork = () => {
    navigate(ROUTE_PATHS.LAUNCHPAD, { replace: true, state: keepLaunchDraft() })
  }
  const goPickMiniProgram = () => navigate(ROUTE_PATHS.MINI_PROGRAM)

  // 动态必填规则：营销地址在营销分配 > 0 时必填；只要填了就校验格式
  const marketingAddressRules: Rule[] = [
    ...(marketing > 0
      ? [{ required: true, message: t('launchpad.msg.addressRequired') }]
      : []),
    {
      validator: (_, value: string) =>
        !value || isValidAddress(value)
          ? Promise.resolve()
          : Promise.reject(new Error(t('launchpad.msg.addressInvalid'))),
    },
  ]

  // 分红下限在分红分配 > 0 时必填
  const dividendMinRules: Rule[] =
    dividend > 0 ? [{ required: true, message: t('launchpad.msg.dividendMinRequired') }] : []

  // 初始买入始终必填（> 0），且不超过可买入上限
  const initialBuyRules: Rule[] = [
    {
      validator: (_, value: string) => {
        if (!value || Number(value) <= 0) {
          return Promise.reject(new Error(t('launchpad.msg.initialBuyRequired')))
        }
        if (maxInitialBuy != null && Number(value) > maxInitialBuy) {
          return Promise.reject(
            new Error(t('launchpad.msg.initialBuyExceedMax', { max: maxInitialBuy })),
          )
        }
        return Promise.resolve()
      },
    },
  ]

  const allocValues: Record<'marketing' | 'dividend' | 'burn', number> = {
    marketing,
    dividend,
    burn,
  }

  return (
    <div className={styles.page}>
      <header className={styles.heading}>
        <div className={styles.headingMain}>
          <div className={styles.titleRow}>
            <h2 className={styles.pageTitle}>{t('launchpad.title')}</h2>
            <Select
              className={styles.launchMode}
              classNames={{ popup: { root: styles.launchModePopup } }}
              value={launchMode}
              placeholder={t('launchpad.launchModePlaceholder')}
              allowClear
              options={launchModeOptions}
              onChange={(value) => setLaunchMode(value ?? undefined)}
              aria-label={t('launchpad.launchModePlaceholder')}
            />
          </div>
          {templateHint ? <p className={styles.templateHint}>{templateHint}</p> : null}
        </div>
        <button type="button" className={styles.pickProgram} onClick={goPickMiniProgram}>
          <span>{t('launchpad.pickMiniProgram')}</span>
          <RightOutlined className={styles.pickArrow} />
        </button>
      </header>

      <div className={styles.body}>
        {/* 左栏：艺术品选择与信息 */}
        <div className={styles.card}>
          <div className={styles.cardTitle}>{t('launchpad.artworkInfoTitle')}</div>
          <ArtworkPreview
            loading={loading}
            hasNft={hasNft}
            artwork={artwork}
            onSelectArtwork={goSelectArtwork}
            onClearArtwork={clearArtwork}
          />
        </div>

        {/* 右栏：代币配置表单 */}
        <div className={styles.card}>
          <div className={styles.cardTitle}>{t('launchpad.configTitle')}</div>
          <LaunchConfigForm
            key={launchDraft ? 'kept-config' : defaultValues.symbol || 'default'}
            form={form}
            defaultValues={defaultValues}
            symbolLocked={hasNft && !launchDraft && !cleared}
            account={account}
            taxRate={taxRate}
            allocTotal={allocTotal}
            allocValid={allocValid}
            allocValues={allocValues}
            maxInitialBuy={maxInitialBuy}
            marketingAddressRules={marketingAddressRules}
            dividendMinRules={dividendMinRules}
            initialBuyRules={initialBuyRules}
            launching={launching}
            onFinish={onFinish}
            onClear={clearLaunchInfo}
          />
        </div>
      </div>
    </div>
  )
}
