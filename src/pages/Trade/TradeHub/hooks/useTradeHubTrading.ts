import { useEffect, useState } from 'react'
import { formatUnits } from 'ethers'
import { useTranslation } from 'react-i18next'
import { App } from 'antd'
import { useBuy } from '@/contracts/RwaTradingHub/hooks/useBuy'
import { useSell } from '@/contracts/RwaTradingHub/hooks/useSell'
import { useApprove } from '@/contracts/RwaToken/hooks/useApprove'
import { useAllowance } from '@/contracts/RwaToken/hooks/useAllowance'
import { useBalanceOf } from '@/contracts/RwaToken/hooks/useBalanceOf'
import { useGetAmountsOut } from '@/contracts/PancakeRouter/hooks/useGetAmountsOut'
import { usePancakeSwap } from '@/contracts/PancakeRouter/hooks/usePancakeSwap'
import { useWallet } from '@/wallet/useWallet'
import { useTxNotify } from '@/hooks/useTxNotify'
import { CONTRACT_ADDRESS } from '@/config'
import { parseTokenAmount } from '@/utils/format'
import type { TradeSide } from '@/pages/Trade/types'
import type { CurveState } from '@/contracts/RwaTradingHub'

/** 买入 Max 时预留的 BNB 手续费缓冲，避免把余额花光导致 gas 不足 */
const GAS_RESERVE = parseTokenAmount('0.001', 18)

type FeeBps = { taxBps: bigint; bps: bigint } | null

interface UseTradeHubTradingOptions {
  token: string
  side: TradeSide
  amount: string
  setAmount: (value: string) => void
  slippage: number
  curveState: CurveState | null
  feeBps: FeeBps
  quoteBuy: (token: string, amount: bigint) => Promise<bigint>
  quoteSell: (token: string, amount: bigint) => Promise<bigint>
  /** 已建池的 Flap 代币走交易对兑换，不再调用旧曲线 */
  dexExecution?: { router: string; wbnb: string; token: string } | null
  /** 刷新序号：交易成功后由外部 +1，用于重算余额/Max */
  refreshKey?: number
  /** 交易成功回调：用于触发全页数据刷新 */
  onTraded?: () => void
}

/** 交易面板的钱包/账户状态、Max 上限计算与买卖提交逻辑 */
export function useTradeHubTrading({
  token,
  side,
  amount,
  setAmount,
  slippage,
  curveState,
  feeBps,
  quoteBuy,
  quoteSell,
  dexExecution = null,
  refreshKey = 0,
  onTraded,
}: UseTradeHubTradingOptions) {
  const { t } = useTranslation()
  const { message } = App.useApp()
  const { account, provider, isCorrectNetwork, switchNetwork } = useWallet()
  const { run: buy } = useBuy()
  const { run: sell } = useSell()
  const { run: approve } = useApprove()
  const { run: getAllowance } = useAllowance()
  const { run: getBalanceOf } = useBalanceOf()
  const { run: getAmountsOut } = useGetAmountsOut()
  const { run: swapOnDex } = usePancakeSwap()
  const { notifyTxSuccess, notifyTxError } = useTxNotify()

  const [submitting, setSubmitting] = useState(false)
  const [maxAmount, setMaxAmount] = useState<bigint | null>(null)

  // 计算「最大购买量」用于输入框占位：买入→最大可投入 BNB，卖出→可卖代币余额
  useEffect(() => {
    if (!token) return
    let cancelled = false
    const compute = async () => {
      try {
        if (side === 'sell') {
          if (!account) return setMaxAmount(null)
          const bal = await getBalanceOf(token, account)
          if (!cancelled) setMaxAmount(bal)
          return
        }
        // 买入：内盘取曲线剩余可募集额为上限（换算为含税的毛入金额，确保 Max 买入后净入账能推动毕业）
        let cap: bigint | null = null
        if (curveState && !curveState.launched) {
          const remaining = curveState.graduationThreshold - curveState.realBnbRaised
          if (remaining > 0n) {
            const netBps = feeBps ? feeBps.bps - feeBps.taxBps : 0n
            cap =
              feeBps && netBps > 0n
                ? (remaining * feeBps.bps + netBps - 1n) / netBps
                : remaining
          } else {
            cap = 0n
          }
        }
        if (account && provider) {
          const bnbBal = await provider.getBalance(account)
          let maxBnb = bnbBal > GAS_RESERVE ? bnbBal - GAS_RESERVE : 0n
          if (cap != null && cap < maxBnb) maxBnb = cap
          if (!cancelled) setMaxAmount(maxBnb)
        } else if (!cancelled) {
          setMaxAmount(cap)
        }
      } catch {
        if (!cancelled) setMaxAmount(null)
      }
    }
    compute()
    return () => {
      cancelled = true
    }
  }, [side, token, account, provider, curveState, feeBps, getBalanceOf, refreshKey])

  /** 按滑点容忍度（slippage%）把预估产出折算为最小可接受产出 */
  const withSlippage = (quoted: bigint) =>
    (quoted * BigInt(Math.round((100 - slippage) * 100))) / 10000n

  /** Max：填入已算好的最大购买量（买入→最大可投入 BNB；卖出→代币余额） */
  const onMax = () => {
    if (maxAmount != null) setAmount(formatUnits(maxAmount, 18))
  }

  const onTrade = async () => {
    const n = Number(amount)
    if (!n || n <= 0) return message.warning(t('trade.msg.amountRequired'))
    if (!account) return message.warning(t('trade.msg.connectFirst'))
    if (!isCorrectNetwork) {
      message.warning(t('trade.msg.wrongNetwork'))
      await switchNetwork()
      return
    }

    const tradeToken = dexExecution?.token || token
    const hub = CONTRACT_ADDRESS.RWA_TRADING_HUB
    setSubmitting(true)
    try {
      if (dexExecution) {
        const spent = parseTokenAmount(amount, 18)
        const path =
          side === 'buy'
            ? [dexExecution.wbnb, dexExecution.token]
            : [dexExecution.token, dexExecution.wbnb]
        let minOut = 0n
        try {
          minOut = withSlippage(await getAmountsOut(dexExecution.router, spent, path))
        } catch {
          // 无法预估时不设滑点保护
        }
        if (side === 'sell') {
          const allowance = await getAllowance(dexExecution.token, account, dexExecution.router)
          if (allowance < spent) {
            message.info(t('trade.msg.approving'))
            await approve(dexExecution.token, dexExecution.router, spent)
          }
        }
        const receipt = await swapOnDex({
          router: dexExecution.router,
          side,
          amount: spent,
          amountOutMin: minOut,
          path,
          to: account,
        })
        if (receipt?.hash) notifyTxSuccess(receipt.hash)
        setAmount('')
        onTraded?.()
        return
      }
      if (side === 'buy') {
        // 买入：amount 为投入的 BNB
        const bnbIn = parseTokenAmount(amount, 18)
        let minTokensOut = 0n
        try {
          minTokensOut = withSlippage(await quoteBuy(tradeToken, bnbIn))
        } catch {
          // 无法预估时不设滑点保护，交由合约校验
        }
        const receipt = await buy(tradeToken, bnbIn, minTokensOut)
        if (receipt?.hash) notifyTxSuccess(receipt.hash)
      } else {
        // 卖出：amount 为卖出的代币数量，先确保已授权 hub 花费代币
        const tokenAmount = parseTokenAmount(amount, 18)
        const allowance = await getAllowance(tradeToken, account, hub)
        if (allowance < tokenAmount) {
          message.info(t('trade.msg.approving'))
          await approve(tradeToken, hub, tokenAmount)
        }
        let minBnbOut = 0n
        try {
          minBnbOut = withSlippage(await quoteSell(tradeToken, tokenAmount))
        } catch {
          // 无法预估时不设滑点保护
        }
        const receipt = await sell(tradeToken, tokenAmount, minBnbOut)
        if (receipt?.hash) notifyTxSuccess(receipt.hash)
      }
      // 交易成功后重置输入框（失败会走 catch，不清空）
      setAmount('')
      // 通知外部刷新全页最新数据（现价/成交/持仓/余额等）
      onTraded?.()
    } catch (err) {
      console.error(err)
      notifyTxError(err)
    } finally {
      setSubmitting(false)
    }
  }

  return { account, maxAmount, submitting, withSlippage, onMax, onTrade }
}
