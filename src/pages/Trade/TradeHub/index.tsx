import { useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Spin } from 'antd'
import {
  ExportOutlined,
  GlobalOutlined,
  LinkOutlined,
  SearchOutlined,
  TelegramFilled,
  TwitterOutlined,
} from '@ant-design/icons'
import { AssetCover } from '@/components/AssetCover'
import { CopyButton } from '@/components/CopyButton'
import { formatNumber, shortenAddress } from '@/utils/format'
import { formatAmountBnb, formatTotalDividendsBnb, SYMBOL_MARKET_CURVE } from '@/utils/symbolTableRow'
import { getAddressExplorerUrl, getTokenExplorerUrl, DEFAULT_CHAIN_ID } from '@/config'
import { useWallet } from '@/wallet/useWallet'
import { ROUTE_PATHS } from '@/router/routes'
import type { TradeSide } from '@/pages/Trade/types'
import { toFiniteNumber, formatQtyOrDash } from '@/pages/Trade/TradeHub/utils/format'
import { useTradeHubDetail } from '@/pages/Trade/TradeHub/hooks/useTradeHubDetail'
import { useTradeHubCurve } from '@/pages/Trade/TradeHub/hooks/useTradeHubCurve'
import { useTradeHubQuote } from '@/pages/Trade/TradeHub/hooks/useTradeHubQuote'
import { useTradeHubTrading } from '@/pages/Trade/TradeHub/hooks/useTradeHubTrading'
import { useTradeHubActivity, type TradeHubPanelTab } from '@/pages/Trade/TradeHub/hooks/useTradeHubActivity'
import { useTradeHubExternalPool } from '@/pages/Trade/TradeHub/hooks/useTradeHubExternalPool'
import { useTradeHubCooldown } from '@/pages/Trade/TradeHub/hooks/useTradeHubCooldown'
import { CurveSection } from '@/pages/Trade/TradeHub/components/CurveSection'
import { ActivityHoldersPanel } from '@/pages/Trade/TradeHub/components/ActivityHoldersPanel'
import { FlapActionPanel } from '@/pages/Trade/TradeHub/components/FlapActionPanel'
import { TradePanel } from '@/pages/Trade/TradeHub/components/TradePanel'
import { useFlapSide } from '@/pages/Trade/TradeHub/hooks/useFlapSide'
import { SimilarSidebar } from '@/pages/Trade/TradeHub/components/SimilarSidebar'
import styles from './index.module.css'

/** 交易页：点击代币进入，展示 Bonding Curve 行情并买入/卖出 */
export function TradeHub() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { id } = useParams()
  const { chainId } = useWallet()

  const [amount, setAmount] = useState('')
  const [side, setSide] = useState<TradeSide>('buy')
  const [slippage, setSlippage] = useState(1)
  const [panelTab, setPanelTab] = useState<TradeHubPanelTab>('activity')
  // 交易成功后 +1，扇出触发各数据 hook 重新拉取最新数据
  const [refreshKey, setRefreshKey] = useState(0)

  const {
    symbolDetail,
    isTokenRoute,
    asset: detailAsset,
    token: detailToken,
    detailLoading,
  } = useTradeHubDetail({
    id,
    onIdChange: () => {
      setAmount('')
    },
    refreshKey,
  })
  const flap = useFlapSide({
    routeId: id,
    amount,
    setAmount,
    refreshKey,
    onChanged: () => setRefreshKey((k) => k + 1),
  })
  const asset = detailAsset ?? flap.asset
  const token = detailToken || flap.tradeToken || ''

  const { curveState, feeBps, dex, antiSnipeSeconds } = useTradeHubCurve(token, refreshKey)
  // 发射后反狙击冷静期：期内禁止买入并倒计时
  const { inCooldown, remainingText } = useTradeHubCooldown(
    curveState?.createdAt,
    antiSnipeSeconds,
  )

  const flapLaunched = flap.snapshot?.status === 2
  /** 未建池：Flap 看 status；旧曲线代币仍看 marketType / launched */
  const showGraduationProgress = flap.snapshot
    ? !flapLaunched
    : symbolDetail?.marketType != null && symbolDetail.marketType !== ''
      ? symbolDetail.marketType === SYMBOL_MARKET_CURVE
      : curveState?.launched !== true
  const isLaunched = flap.snapshot ? flapLaunched : !showGraduationProgress

  // 外盘行情图：优先详情里的 pair，缺省再链上 getPair（仅已毕业且无 pair 时查链）
  const { poolAddress: onchainPool, resolving: poolResolving } = useTradeHubExternalPool(
    token,
    dex,
    isLaunched && !symbolDetail?.pair,
  )
  const flapPair =
    flap.snapshot?.pair && !/^0x0{40}$/i.test(flap.snapshot.pair) ? flap.snapshot.pair : ''
  const poolAddress = flapPair || symbolDetail?.pair || onchainPool
  const { est, estLoading, quoteBuy, quoteSell } = useTradeHubQuote(
    amount,
    side,
    token,
    curveState,
    dex,
    flap.tradeToken,
  )
  const { account, maxAmount, submitting, withSlippage, onMax, onTrade } = useTradeHubTrading({
    token,
    side,
    amount,
    setAmount,
    slippage,
    curveState,
    feeBps,
    quoteBuy,
    quoteSell,
    dexExecution:
      flap.tradeToken && dex
        ? { router: dex.router, wbnb: dex.wbnb, token: flap.tradeToken }
        : null,
    refreshKey,
    onTraded: () => setRefreshKey((k) => k + 1),
  })
  const {
    tradeRows,
    tradeLoading,
    tradeLoadingMore,
    tradeHasMore,
    onTradeScroll,
    similarRows,
    holderList,
    holderLoading,
  } = useTradeHubActivity(token, panelTab, refreshKey)

  const socialLinks = useMemo(() => {
    const toHref = (raw?: string) => {
      if (!raw || !raw.trim()) return null
      const url = raw.trim()
      if (/^https?:\/\//i.test(url)) return url
      return `https://${url}`
    }
    return [
      {
        key: 'twitter',
        href: toHref(symbolDetail?.twitter),
        label: 'Twitter',
        icon: <TwitterOutlined />,
      },
      {
        key: 'website',
        href: toHref(symbolDetail?.website),
        label: 'Website',
        icon: <GlobalOutlined />,
      },
      {
        key: 'telegram',
        href: toHref(symbolDetail?.telegram),
        label: 'Telegram',
        icon: <TelegramFilled />,
      },
      {
        key: 'debox',
        href: toHref(symbolDetail?.debox),
        label: 'Debox',
        icon: <LinkOutlined />,
      },
    ].filter((item) => !!item.href)
  }, [symbolDetail?.twitter, symbolDetail?.website, symbolDetail?.telegram, symbolDetail?.debox])

  // token 详情未返回前只显示加载，避免旧内容闪烁
  if (isTokenRoute && !asset && (detailLoading || flap.resolving)) {
    return (
      <div className={styles.page}>
        <div style={{ display: 'flex', justifyContent: 'center', padding: '48px 0' }}>
          <Spin tip={t('common.loading')} />
        </div>
      </div>
    )
  }

  if (!asset) {
    return (
      <div className={styles.page}>
        <p>{t('trade.notFound')}</p>
      </div>
    )
  }

  const totalSupply = toFiniteNumber(symbolDetail?.totalSupply)
  const burned = toFiniteNumber(symbolDetail?.burnAmount) ?? 0
  const circulating =
    totalSupply != null ? Math.max(0, totalSupply - burned) : null
  const circulatingText = circulating != null ? formatNumber(circulating) : '-'
  const marketCapText = formatAmountBnb(symbolDetail?.marketCap)
  const progressPct =
    flap.snapshot && flap.snapshot.status !== 2
      ? flap.snapshot.progress
      : (toFiniteNumber(symbolDetail?.graduationProgress) ?? asset.progress)
  const progressWidth = Math.max(0, Math.min(100, progressPct))
  const progressText = `${progressWidth.toFixed(2)}%`
  const raisedNum = toFiniteNumber(symbolDetail?.realBnbRaised)
  const targetNum = toFiniteNumber(symbolDetail?.graduationThreshold)
  const remainingNum =
    raisedNum != null && targetNum != null ? Math.max(0, targetNum - raisedNum) : null
  const symbolRaiseBoard = {
    statusText: t('trade.raise.status'),
    raisedText: formatAmountBnb(symbolDetail?.realBnbRaised),
    targetText: formatAmountBnb(symbolDetail?.graduationThreshold),
    remainingText: remainingNum == null ? '-' : formatAmountBnb(remainingNum),
    progressText,
    progressWidth,
  }
  const raiseBoard = flap.board ?? symbolRaiseBoard
  const symbolText = asset.code.startsWith('$') ? asset.code : `$${asset.code}`
  const headSubText = symbolDetail?.name || asset.name || '-'
  const tokenAddress = asset.tokenAddress || ''
  const creatorAddress =
    symbolDetail?.creator ||
    (flap.snapshot?.creator && !/^0x0{40}$/i.test(flap.snapshot.creator)
      ? flap.snapshot.creator
      : '')
  const tokenAddressText = tokenAddress ? shortenAddress(tokenAddress, 6) || '-' : '-'
  const creatorAddressText = creatorAddress ? shortenAddress(creatorAddress, 6) || '-' : '-'
  const tokenExplorerUrl = tokenAddress ? getAddressExplorerUrl(tokenAddress) : ''
  const tokenPageExplorerUrl = tokenAddress ? getTokenExplorerUrl(tokenAddress) : ''
  const creatorExplorerUrl = creatorAddress ? getAddressExplorerUrl(creatorAddress) : ''

  const tradeInfo = [
    { label: t('trade.info.supply'), value: formatQtyOrDash(symbolDetail?.totalSupply) },
    { label: t('trade.info.sold'), value: circulatingText },
    { label: t('trade.info.marketCap'), value: marketCapText },
    {
      label: t('trade.info.totalDividends'),
      value: formatTotalDividendsBnb(
        symbolDetail?.totalDividendsDistributed,
        symbolDetail?.pendingUndistributedDividends,
      ),
    },
    { label: t('trade.info.holders'), value: formatQtyOrDash(symbolDetail?.holders) },
    { label: t('trade.info.volume24h'), value: formatAmountBnb(symbolDetail?.volume24h) },
  ]

  /** 切换买/卖，同时清空输入框 */
  const switchSide = (next: TradeSide) => {
    setSide(next)
    setAmount('')
  }

  const goArtDetail = () => {
    const nftContract = symbolDetail?.nftContract || asset.nftContract
    const nftTokenId = symbolDetail?.nftTokenId ?? asset.nftTokenId
    if (!nftContract || nftTokenId == null) return
    navigate(
      `${ROUTE_PATHS.ART}/${encodeURIComponent(nftContract)}/${nftTokenId}`,
    )
  }

  return (
    <div className={styles.page}>
      <div className={styles.layout}>
        {/* 左侧：代币信息 + 曲线 + 持币 */}
        <div className={styles.mainCol}>
          <div className={styles.header}>
            <div className={styles.headCoverWrap}>
              <AssetCover
                hue={asset.hue}
                coverImageSrc={asset.coverImageSrc}
                showMaMark={false}
                className={styles.headCover}
              />
              <div className={`${styles.headCoverLabel} ${styles.headCoverLabelDesktop}`}>
                <span className={styles.headCoverLabelText}>{headSubText}</span>
                <button
                  type="button"
                  className={styles.headCoverLabelGo}
                  onClick={goArtDetail}
                  aria-label={t('tx.viewDetail')}
                  title={t('tx.viewDetail')}
                >
                  <ExportOutlined />
                </button>
              </div>
            </div>
            <div className={styles.headMain}>
              <div className={styles.headMeta}>
                <div className={styles.headTop}>
                  <div className={styles.headName}>{symbolText}</div>
                  {!showGraduationProgress ? (
                    <span className={styles.graduated}>{t('leaderboard.graduated')}</span>
                  ) : null}
                </div>
                <div className={`${styles.headCoverLabel} ${styles.headCoverLabelMobile}`}>
                  <span className={styles.headCoverLabelText}>{headSubText}</span>
                  <button
                    type="button"
                    className={styles.headCoverLabelGo}
                    onClick={goArtDetail}
                    aria-label={t('tx.viewDetail')}
                    title={t('tx.viewDetail')}
                  >
                    <ExportOutlined />
                  </button>
                </div>
                <div className={styles.headAddrs}>
                  <div className={styles.headAddrRow}>
                    <span className={styles.headAddrLabel}>{t('trade.contract')}</span>
                    {tokenExplorerUrl ? (
                      <a
                        className={`${styles.headAddrValue} ${styles.headAddrLink}`}
                        href={tokenExplorerUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        title={tokenAddress}
                      >
                        {tokenAddressText}
                      </a>
                    ) : (
                      <span className={styles.headAddrValue}>{tokenAddressText}</span>
                    )}
                    <CopyButton
                      text={tokenAddress}
                      className={styles.headAddrCopy}
                      disabled={!tokenAddress}
                    />
                  </div>
                  <div className={styles.headAddrRow}>
                    <span className={styles.headAddrLabel}>{t('trade.creator')}</span>
                    {creatorExplorerUrl ? (
                      <a
                        className={`${styles.headAddrValue} ${styles.headAddrLink}`}
                        href={creatorExplorerUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        title={creatorAddress}
                      >
                        {creatorAddressText}
                      </a>
                    ) : (
                      <span className={styles.headAddrValue}>{creatorAddressText}</span>
                    )}
                    <CopyButton
                      text={creatorAddress}
                      className={styles.headAddrCopy}
                      disabled={!creatorAddress}
                    />
                    {(tokenPageExplorerUrl || socialLinks.length > 0) && (
                      <span className={styles.headSocials}>
                        {tokenPageExplorerUrl && (
                          <a
                            className={styles.headSocialLink}
                            href={tokenPageExplorerUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={t('trade.viewOnExplorer')}
                            title={t('trade.viewOnExplorer')}
                          >
                            <SearchOutlined />
                          </a>
                        )}
                        {socialLinks.map((item) => (
                          <a
                            key={item.key}
                            className={styles.headSocialLink}
                            href={item.href!}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={item.label}
                            title={item.label}
                          >
                            {item.icon}
                          </a>
                        ))}
                      </span>
                    )}
                  </div>
                </div>
                {showGraduationProgress ? (
                  <div className={styles.statusProgress}>
                    <div className={styles.statusProgressRow}>
                      <span className={styles.statusProgressLabel}>{t('trade.raise.progress')}</span>
                      <div className={styles.statusProgressBar}>
                        <div
                          className={styles.statusProgressFill}
                          style={{ width: `${progressWidth}%` }}
                        />
                      </div>
                      <span className={styles.statusProgressText}>{progressText}</span>
                    </div>
                  </div>
                ) : null}
              </div>

              <div className={styles.headTradeInfo}>
                <div className={styles.headTradeInfoTitle}>{t('trade.tradeInfoTitle')}</div>
                <div className={styles.infoGrid}>
                  {tradeInfo.map((it) => (
                    <div key={it.label} className={styles.infoRow}>
                      <span className={styles.infoLabel}>{it.label}</span>
                      <span className={styles.infoValue}>{it.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <CurveSection
            refreshKey={refreshKey}
            isLaunched={isLaunched}
            chainId={chainId ?? DEFAULT_CHAIN_ID}
            poolAddress={poolAddress}
            poolResolving={poolResolving}
            raise={raiseBoard}
          />

          <ActivityHoldersPanel
            panelTab={panelTab}
            onPanelTabChange={setPanelTab}
            tradeRows={tradeRows}
            tradeLoading={tradeLoading}
            tradeLoadingMore={tradeLoadingMore}
            tradeHasMore={tradeHasMore}
            onTradeScroll={onTradeScroll}
            holderList={holderList}
            holderLoading={holderLoading}
          />
        </div>

        {/* 右侧：兑换 + 相似代币 */}
        <div className={styles.sideCol}>
          {flap.resolving ? (
            <div className={`${styles.card} ${styles.tradePanel}`}>
              <Spin />
            </div>
          ) : flap.view?.replaceTrade ? (
            <FlapActionPanel
              view={flap.view}
              amount={amount}
              setAmount={setAmount}
              onMax={flap.onMax}
              account={account}
              submitting={flap.submitting}
              onAction={flap.onAction}
            />
          ) : (
            <>
              <TradePanel
                side={side}
                onSwitchSide={switchSide}
                amount={amount}
                setAmount={setAmount}
                maxAmount={maxAmount}
                onMax={onMax}
                slippage={slippage}
                setSlippage={setSlippage}
                est={est}
                estLoading={estLoading}
                withSlippage={withSlippage}
                account={account}
                submitting={submitting}
                onTrade={onTrade}
                cooldownActive={inCooldown}
                cooldownText={remainingText}
              />
              {flap.view ? (
                <FlapActionPanel
                  view={flap.view}
                  amount={amount}
                  setAmount={setAmount}
                  onMax={flap.onMax}
                  account={account}
                  submitting={flap.submitting}
                  onAction={flap.onAction}
                />
              ) : null}
            </>
          )}

          <SimilarSidebar
            items={similarRows}
            onSelect={(tokenId) =>
              navigate(`${ROUTE_PATHS.TRADE}/${encodeURIComponent(tokenId)}`)
            }
          />
        </div>
      </div>
    </div>
  )
}
