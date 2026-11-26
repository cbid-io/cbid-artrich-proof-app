import { useCallback, useEffect, useMemo, useState } from 'react'
import { formatUnits, ZeroAddress } from 'ethers'
import { useTranslation } from 'react-i18next'
import { App } from 'antd'
import { formatMsTimestamp, formatTokenAmount, parseTokenAmount, shortenAddress } from '@/utils/format'
import { formatAmountBnb, hueFromAddress } from '@/utils/symbolTableRow'
import { useWallet } from '@/wallet/useWallet'
import { getReadonlyProvider } from '@/wallet/readonlyProvider'
import { useTxNotify } from '@/hooks/useTxNotify'
import { FlapLauncherContract } from '@/contracts/FlapLauncher'
import {
  findFlapByToken,
  readFlapSnapshot,
  type FlapLauncherSnapshot,
} from '@/contracts/FlapLauncher/readSnapshot'
import type { RaiseBoardView } from '@/pages/Trade/TradeHub/components/CurveSection'
import type { LaunchAsset } from '@/pages/Trade/TradeHub/utils/asset'

const GAS_RESERVE = parseTokenAmount('0.001', 18)

export type FlapActionId =
  | 'contribute'
  | 'retry'
  | 'refund'
  | 'withdraw'
  | 'claimBuyer'
  | 'claimCreator'

export interface FlapSideAction {
  id: FlapActionId
  label: string
}

export interface FlapSideRow {
  label: string
  value: string
}

/** 右侧面板已经算好的文案。视图只读这些字段。 */
export interface FlapSideView {
  /** 为 true 时替换买入/卖出；建池后为 false，只在买卖下方追加领取 */
  replaceTrade: boolean
  title: string
  hint: string
  rows: FlapSideRow[]
  showAmount: boolean
  maxPlaceholder: string
  primary: FlapSideAction | null
  secondary: FlapSideAction | null
  primaryDisabled: boolean
}

interface UseFlapSideOptions {
  routeId: string | undefined
  amount: string
  setAmount: (value: string) => void
  refreshKey: number
  onChanged: () => void
}

function isZero(value: string): boolean {
  return !value || value.toLowerCase() === ZeroAddress
}

function bnbText(value: bigint): string {
  return formatAmountBnb(formatUnits(value, 18))
}

function sameAddress(a: string, b: string): boolean {
  return a.toLowerCase() === b.toLowerCase()
}

function toAsset(snapshot: FlapLauncherSnapshot): LaunchAsset {
  const label = snapshot.symbol || snapshot.name || shortenAddress(snapshot.launcher, 4)
  const address =
    snapshot.status === 2 && !isZero(snapshot.token) ? snapshot.token : snapshot.launcher
  return {
    id: snapshot.launcher,
    tokenId: 0,
    code: label,
    name: snapshot.name || label,
    valuation: 0,
    marketCap: 0,
    change24h: 0,
    progress: snapshot.progress,
    toDexAmount: 0,
    hue: hueFromAddress(snapshot.launcher),
    nftContract: '',
    nftTokenId: 0,
    tokenAddress: address,
  }
}

/** 读取 Launcher 阶段，并提供认购 / 退款 / 重试 / 领取 */
export function useFlapSide({
  routeId,
  amount,
  setAmount,
  refreshKey,
  onChanged,
}: UseFlapSideOptions) {
  const { t } = useTranslation()
  const { message } = App.useApp()
  const { account, provider, signer, isCorrectNetwork, switchNetwork } = useWallet()
  const { notifyTxSuccess, notifyTxError } = useTxNotify()
  const [snapshot, setSnapshot] = useState<FlapLauncherSnapshot | null>(null)
  const [resolving, setResolving] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [maxAmount, setMaxAmount] = useState<bigint | null>(null)

  useEffect(() => {
    if (!routeId) {
      setSnapshot(null)
      setResolving(false)
      return
    }
    let cancelled = false
    const reader = provider ?? getReadonlyProvider()
    setResolving(true)
    readFlapSnapshot(reader, routeId, account ?? null)
      .then(async (next) => {
        if (cancelled) return
        if (next) {
          setSnapshot(next)
          return
        }
        setSnapshot(null)
        setResolving(false)
        const byToken = await findFlapByToken(reader, routeId, account ?? null)
        if (!cancelled && byToken) setSnapshot(byToken)
      })
      .catch(() => {
        if (!cancelled) setSnapshot(null)
      })
      .finally(() => {
        if (!cancelled) setResolving(false)
      })
    return () => {
      cancelled = true
    }
  }, [routeId, account, provider, refreshKey])

  useEffect(() => {
    if (!snapshot || snapshot.status !== 0 || snapshot.now >= snapshot.deadline || !account) {
      setMaxAmount(null)
      return
    }
    let cancelled = false
    const reader = provider ?? getReadonlyProvider()
    reader
      .getBalance(account)
      .then((balance) => {
        if (cancelled) return
        const spendable = balance > GAS_RESERVE ? balance - GAS_RESERVE : 0n
        const cap =
          snapshot.remaining > 0n && snapshot.remaining < spendable
            ? snapshot.remaining
            : spendable
        setMaxAmount(cap)
      })
      .catch(() => {
        if (!cancelled) setMaxAmount(null)
      })
    return () => {
      cancelled = true
    }
  }, [snapshot, account, provider, refreshKey])

  const amountWei = useMemo(() => {
    try {
      if (!amount || Number(amount) <= 0) return 0n
      return parseTokenAmount(amount, 18)
    } catch {
      return 0n
    }
  }, [amount])

  const asset = useMemo(() => (snapshot ? toAsset(snapshot) : null), [snapshot])

  const board = useMemo((): RaiseBoardView | null => {
    if (!snapshot || snapshot.status === 2) return null
    const remaining =
      snapshot.remaining > 0n
        ? snapshot.remaining
        : snapshot.target > snapshot.raised
          ? snapshot.target - snapshot.raised
          : 0n
    const hint =
      snapshot.status === 3 || snapshot.now >= snapshot.deadline
        ? t('trade.flap.refundOpen')
        : snapshot.status === 1
          ? snapshot.now >= snapshot.retryDeadline
            ? t('trade.flap.overtime')
            : t('trade.flap.pending')
          : t('trade.flap.raising')
    return {
      statusText: hint,
      raisedText: bnbText(snapshot.raised),
      targetText: bnbText(snapshot.target),
      remainingText: bnbText(remaining),
      progressText: `${snapshot.progress.toFixed(2)}%`,
      progressWidth: Math.max(0, Math.min(100, snapshot.progress)),
    }
  }, [snapshot, t])

  const view = useMemo((): FlapSideView | null => {
    if (!snapshot) return null
    const deadlineText = formatMsTimestamp(Number(snapshot.deadline) * 1000) || '-'
    const shareText =
      snapshot.target > 0n && amountWei > 0n
        ? formatTokenAmount((snapshot.icoTokens * amountWei) / snapshot.target, 18, 4)
        : '-'
    const isCreator = !!account && sameAddress(account, snapshot.creator)
    const refundDue =
      snapshot.refundable > 0n ||
      snapshot.status === 3 ||
      (snapshot.status === 0 && snapshot.now >= snapshot.deadline) ||
      (snapshot.status === 1 && snapshot.now >= snapshot.retryDeadline)
    const canRetry = snapshot.status === 1 && snapshot.now < snapshot.retryDeadline
    const canContribute = snapshot.status === 0 && snapshot.now < snapshot.deadline

    if (snapshot.status === 2) {
      const rows: FlapSideRow[] = []
      if (snapshot.claimableBuyer > 0n) {
        rows.push({
          label: t('trade.flap.claimable'),
          value: formatTokenAmount(snapshot.claimableBuyer, 18, 4),
        })
      }
      if (isCreator && snapshot.claimableCreator > 0n) {
        rows.push({
          label: t('trade.flap.claimCreator'),
          value: formatTokenAmount(snapshot.claimableCreator, 18, 4),
        })
      }
      if (snapshot.credit > 0n) {
        rows.push({ label: t('trade.flap.credit'), value: bnbText(snapshot.credit) })
      }
      const primary: FlapSideAction | null =
        snapshot.claimableBuyer > 0n
          ? { id: 'claimBuyer', label: t('trade.flap.claim') }
          : isCreator && snapshot.claimableCreator > 0n
            ? { id: 'claimCreator', label: t('trade.flap.claimCreator') }
            : snapshot.credit > 0n
              ? { id: 'withdraw', label: t('trade.flap.withdraw') }
              : null
      const secondary: FlapSideAction | null =
        primary?.id === 'claimBuyer' && isCreator && snapshot.claimableCreator > 0n
          ? { id: 'claimCreator', label: t('trade.flap.claimCreator') }
          : primary && primary.id !== 'withdraw' && snapshot.credit > 0n
            ? { id: 'withdraw', label: t('trade.flap.withdraw') }
            : null
      if (!primary && rows.length === 0) return null
      return {
        replaceTrade: false,
        title: t('trade.flap.claim'),
        hint: '',
        rows,
        showAmount: false,
        maxPlaceholder: '0.0',
        primary,
        secondary,
        primaryDisabled: submitting,
      }
    }

    const rows: FlapSideRow[] = [
      { label: t('trade.flap.myContribution'), value: bnbText(snapshot.contribution) },
      { label: t('trade.flap.deadline'), value: deadlineText },
    ]
    if (canContribute) {
      rows.splice(1, 0, { label: t('trade.flap.share'), value: shareText })
    }
    if (refundDue) {
      rows.push({
        label: t('trade.flap.refundable'),
        value: bnbText(snapshot.refundable > 0n ? snapshot.refundable : snapshot.contribution),
      })
    }
    if (snapshot.credit > 0n) {
      rows.push({ label: t('trade.flap.credit'), value: bnbText(snapshot.credit) })
    }

    const hint = canContribute
      ? t('trade.flap.raising')
      : canRetry
        ? t('trade.flap.pending')
        : snapshot.status === 1 && snapshot.now >= snapshot.retryDeadline
          ? t('trade.flap.overtime')
          : t('trade.flap.refundOpen')

    const primary: FlapSideAction | null = canContribute
      ? { id: 'contribute', label: t('trade.flap.contribute') }
      : canRetry
        ? { id: 'retry', label: t('trade.flap.retry') }
        : refundDue
          ? { id: 'refund', label: t('trade.flap.refund') }
          : null
    const secondary: FlapSideAction | null =
      primary?.id !== 'refund' && refundDue
        ? { id: 'refund', label: t('trade.flap.refund') }
        : snapshot.credit > 0n
          ? { id: 'withdraw', label: t('trade.flap.withdraw') }
          : null

    return {
      replaceTrade: true,
      title: t('trade.raise.title'),
      hint,
      rows,
      showAmount: canContribute,
      maxPlaceholder: maxAmount != null ? formatUnits(maxAmount, 18) : '0.0',
      primary,
      secondary,
      primaryDisabled: submitting || (canContribute && amountWei <= 0n),
    }
  }, [snapshot, amountWei, account, maxAmount, submitting, t])

  const onMax = () => {
    if (maxAmount != null) setAmount(formatUnits(maxAmount, 18))
  }

  const onAction = useCallback(
    async (id: FlapActionId) => {
      if (!snapshot) return
      if (!account || !signer) {
        message.warning(t('trade.msg.connectFirst'))
        return
      }
      if (!isCorrectNetwork) {
        message.warning(t('trade.msg.wrongNetwork'))
        await switchNetwork()
        return
      }
      if (id === 'contribute' && amountWei <= 0n) {
        message.warning(t('trade.msg.amountRequired'))
        return
      }
      setSubmitting(true)
      try {
        const launcher = new FlapLauncherContract(snapshot.launcher, signer)
        const tx =
          id === 'contribute'
            ? await launcher.contribute(amountWei)
            : id === 'retry'
              ? await launcher.retryLiquidity()
              : id === 'refund'
                ? await launcher.refund(account)
                : id === 'withdraw'
                  ? await launcher.withdrawCredit(account)
                  : id === 'claimBuyer'
                    ? await launcher.claimBuyer()
                    : await launcher.claimCreator()
        const receipt = await tx.wait()
        if (receipt?.hash) notifyTxSuccess(receipt.hash)
        if (id === 'contribute') setAmount('')
        onChanged()
      } catch (err) {
        console.error(err)
        notifyTxError(err)
      } finally {
        setSubmitting(false)
      }
    },
    [
      snapshot,
      account,
      signer,
      isCorrectNetwork,
      switchNetwork,
      amountWei,
      message,
      t,
      notifyTxSuccess,
      notifyTxError,
      setAmount,
      onChanged,
    ],
  )

  const tradeToken =
    snapshot?.status === 2 && snapshot.token && !isZero(snapshot.token) ? snapshot.token : null

  return { resolving, snapshot, asset, board, view, submitting, onMax, onAction, tradeToken }
}
