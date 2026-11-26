import { useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Form } from 'antd'
import { RightOutlined } from '@ant-design/icons'
import { ROUTE_PATHS } from '@/router/routes'
import { useWallet } from '@/wallet/useWallet'
import {
  DEFAULT_LAUNCH_FORM_VALUES,
  type LaunchFormValues,
  type LaunchpadLocationState,
} from '@/pages/Launchpad/types'
import { TAX_BASE_BPS, WEIGHT_MAX, WEIGHT_MIN } from '@/pages/Launchpad/utils/launchParams'
import { useArtworkDetail } from '@/pages/Launchpad/hooks/useArtworkDetail'
import { useLaunchSymbol } from '@/pages/Launchpad/hooks/useLaunchSymbol'
import { useLaunchSubmit } from '@/pages/Launchpad/hooks/useLaunchSubmit'
import { ArtworkPreview } from '@/pages/Launchpad/components/ArtworkPreview'
import { LaunchConfigForm } from '@/pages/Launchpad/components/LaunchConfigForm'
import styles from './index.module.css'

/** 发射台：选择艺术品并创建一轮 Flap 募资 */
export function Launchpad() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const location = useLocation()
  const [form] = Form.useForm<LaunchFormValues>()
  const [cleared, setCleared] = useState(false)
  const locationState = location.state as LaunchpadLocationState | null
  const launchDraft = locationState?.launchDraft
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
  useLaunchSymbol(
    form,
    routeNftContract,
    routeNftTokenId,
    !launchDraft && !cleared,
    artwork?.name ?? '',
  )

  const marketingBps = Form.useWatch('marketingBps', form) ?? defaultValues.marketingBps
  const dividendBps = Form.useWatch('dividendBps', form) ?? defaultValues.dividendBps
  const burnBps = Form.useWatch('burnBps', form) ?? defaultValues.burnBps
  const raiseToPoolBps = Form.useWatch('raiseToPoolBps', form) ?? defaultValues.raiseToPoolBps
  const deadlineDays = Form.useWatch('deadlineDays', form) ?? defaultValues.deadlineDays

  const allocTotal = marketingBps + dividendBps + burnBps
  const allocValid = allocTotal >= WEIGHT_MIN && allocTotal <= WEIGHT_MAX
  const launchTexts = useMemo(() => {
    const nominalBps = TAX_BASE_BPS + allocTotal
    const raiseWhole = Math.floor(raiseToPoolBps / 100)
    const raiseFrac = String(raiseToPoolBps % 100).padStart(2, '0')
    const taxWhole = Math.floor(nominalBps / 100)
    const taxFrac = String(nominalBps % 100).padStart(2, '0')
    return {
      allocSummaryText: t('launchpad.allocSummary', {
        total: allocTotal,
        min: WEIGHT_MIN,
        max: WEIGHT_MAX,
        tax: `${taxWhole}.${taxFrac}%`,
      }),
      raiseToPoolText: `${raiseWhole}.${raiseFrac}%`,
      deadlineText: t('launchpad.deadlineValue', { days: deadlineDays }),
    }
  }, [allocTotal, deadlineDays, raiseToPoolBps, t])

  useEffect(() => {
    if (launchDraft) {
      form.setFieldsValue(launchDraft.form)
      return
    }
    if (!launchPreset) return
    form.setFieldsValue(launchPreset)
  }, [form, launchDraft, launchPreset])

  const { onFinish, launching } = useLaunchSubmit({
    form,
    artwork,
    routeNftContract,
    routeNftTokenId,
    account,
    isCorrectNetwork,
    switchNetwork,
    onSuccess: () => navigate(ROUTE_PATHS.LAUNCHPAD),
  })

  const clearLaunchInfo = () => {
    setCleared(true)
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
    },
  })

  const goSelectArtwork = () => {
    navigate(ROUTE_PATHS.LIBRARY, { state: keepLaunchDraft() })
  }

  const clearArtwork = () => {
    navigate(ROUTE_PATHS.LAUNCHPAD, { replace: true, state: keepLaunchDraft() })
  }
  const goPickMiniProgram = () => navigate(ROUTE_PATHS.MINI_PROGRAM)

  const allocValues = {
    marketing: marketingBps,
    dividend: dividendBps,
    burn: burnBps,
  }

  return (
    <div className={styles.page}>
      <header className={styles.heading}>
        <div className={styles.headingMain}>
          <h2 className={styles.pageTitle}>{t('launchpad.title')}</h2>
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
            allocTotal={allocTotal}
            allocValid={allocValid}
            allocSummaryText={launchTexts.allocSummaryText}
            allocValues={allocValues}
            raiseToPoolText={launchTexts.raiseToPoolText}
            deadlineText={launchTexts.deadlineText}
            launching={launching}
            onFinish={onFinish}
            onClear={clearLaunchInfo}
          />
        </div>
      </div>
    </div>
  )
}
