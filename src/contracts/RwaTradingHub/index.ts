import type { ContractRunner, TransactionResponse } from 'ethers'
import { BaseContract } from '@/contracts/BaseContract'
import { RWA_TRADING_HUB_ABI } from './abi'

/** 交易税费（基点），买卖时从产出中扣除 */
export interface TradingFees {
  /** 平台税（基点） */
  platformTaxBps: bigint
  /** 二级市场税（基点） */
  secondaryTaxBps: bigint
  /** 基点分母（通常 10000） */
  bps: bigint
}

/** 某代币在 Bonding Curve 上的状态（curves 读方法返回） */
export interface CurveState {
  /** 是否已注册 */
  exists: boolean
  /** 是否已毕业（迁移到 DEX） */
  launched: boolean
  /** 虚拟 BNB 储备 */
  vBnbReserve: bigint
  /** 虚拟代币储备 */
  vTokenReserve: bigint
  /** 曲线剩余可售代币 */
  saleTokensRemaining: bigint
  /** 已募集的真实 BNB */
  realBnbRaised: bigint
  /** 毕业阈值（真实 BNB） */
  graduationThreshold: bigint
  /** 迁移到 DEX 的流动性代币量 */
  yLiquidity: bigint
  /** 创建时间戳 */
  createdAt: bigint
}

/**
 * RwaTradingHub 合约封装类（Bonding Curve 买卖）。
 * 通过 hooks 目录下的独立 hook 实例化并调用，页面无需关心实例化细节。
 * runner 传 Provider 只读，传 Signer 可读可写。
 */
export class RwaTradingHubContract extends BaseContract {
  constructor(address: string, runner: ContractRunner) {
    super(address, RWA_TRADING_HUB_ABI, runner)
  }

  /** ---------- 读方法 ---------- */

  /** 曲线现价（每代币的 BNB 价格，1e18 精度） */
  curveSpotPrice(token: string): Promise<bigint> {
    return this.contract.curveSpotPrice(token)
  }

  /** 预估：投入 bnbIn 可买到的代币数量 */
  quoteBuy(token: string, bnbIn: bigint): Promise<bigint> {
    return this.contract.quoteBuy(token, bnbIn)
  }

  /** 预估：卖出 tokenAmount 可得到的 BNB 数量 */
  quoteSell(token: string, tokenAmount: bigint): Promise<bigint> {
    return this.contract.quoteSell(token, tokenAmount)
  }

  /** 读取平台/二级税费（基点）与基点分母 */
  async getFees(): Promise<TradingFees> {
    const [platformTaxBps, secondaryTaxBps, bps] = await Promise.all([
      this.contract.PLATFORM_TAX_BPS() as Promise<bigint>,
      this.contract.SECONDARY_TAX_BPS() as Promise<bigint>,
      this.contract.BPS() as Promise<bigint>,
    ])
    return { platformTaxBps, secondaryTaxBps, bps }
  }

  /** 读取某代币的曲线状态 */
  async getCurveState(token: string): Promise<CurveState> {
    const c = await this.contract.curves(token)
    return {
      exists: c.exists,
      launched: c.launched,
      vBnbReserve: c.vBnbReserve,
      vTokenReserve: c.vTokenReserve,
      saleTokensRemaining: c.saleTokensRemaining,
      realBnbRaised: c.realBnbRaised,
      graduationThreshold: c.graduationThreshold,
      yLiquidity: c.yLiquidity,
      createdAt: c.createdAt,
    }
  }

  /** 工厂合约地址 */
  factory(): Promise<string> {
    return this.contract.factory()
  }

  /** 合约 owner 地址 */
  owner(): Promise<string> {
    return this.contract.owner()
  }

  /** 平台手续费收款地址 */
  platformFeeAddress(): Promise<string> {
    return this.contract.platformFeeAddress()
  }

  /** 二级市场手续费收款地址 */
  secondaryFeeAddress(): Promise<string> {
    return this.contract.secondaryFeeAddress()
  }

  /** 毕业迁移用的 V2 Router 地址 */
  v2Router(): Promise<string> {
    return this.contract.v2Router()
  }

  /** WBNB 地址 */
  wbnb(): Promise<string> {
    return this.contract.wbnb()
  }

  /** 初始虚拟 BNB 储备参数 */
  vBnb0(): Promise<bigint> {
    return this.contract.vBnb0()
  }

  /** 曲线可售代币量参数 */
  ySale(): Promise<bigint> {
    return this.contract.ySale()
  }

  /** 迁移到 DEX 的流动性代币量参数 */
  yLiquidity(): Promise<bigint> {
    return this.contract.yLiquidity()
  }

  /** 反狙击（anti-snipe）持续秒数 */
  antiSnipeSeconds(): Promise<bigint> {
    return this.contract.antiSnipeSeconds()
  }

  /** 销毁地址 */
  dead(): Promise<string> {
    return this.contract.DEAD()
  }

  /** 创建者反狙击期内最大买入占比（基点） */
  maxCreatorBuyBps(): Promise<bigint> {
    return this.contract.maxCreatorBuyBps()
  }

  /** 反狙击期内单地址最大持仓占比（基点） */
  maxEarlyHoldBps(): Promise<bigint> {
    return this.contract.maxEarlyHoldBps()
  }

  /** 给定税费分配下，创建者首次买入允许投入的最大 BNB（wei） */
  maxInitialBuyBnb(marketingBps: number, burnBps: number, dividendBps: number): Promise<bigint> {
    return this.contract.maxInitialBuyBnb(marketingBps, burnBps, dividendBps)
  }

  /** ---------- 写方法 ---------- */

  /** 买入：投入 bnbIn（wei）的 BNB，最少收到 minTokensOut 个代币 */
  buy(
    token: string,
    bnbIn: bigint,
    minTokensOut: bigint = 0n,
  ): Promise<TransactionResponse> {
    return this.contract.buy(token, minTokensOut, { value: bnbIn })
  }

  /** 卖出：卖出 tokenAmount 个代币，最少收到 minBnbOut（wei）的 BNB（需先对 hub 授权代币） */
  sell(
    token: string,
    tokenAmount: bigint,
    minBnbOut: bigint = 0n,
  ): Promise<TransactionResponse> {
    return this.contract.sell(token, tokenAmount, minBnbOut)
  }

  /** 首次买入：投入 bnbIn（wei）的 BNB 为 recipient 买入，最少收到 minTokensOut 个代币 */
  initialBuy(
    token: string,
    recipient: string,
    bnbIn: bigint,
    minTokensOut: bigint = 0n,
  ): Promise<TransactionResponse> {
    return this.contract.initialBuy(token, recipient, minTokensOut, {
      value: bnbIn,
    })
  }

  /** 注册代币到交易中心（开启 Bonding Curve） */
  register(token: string): Promise<TransactionResponse> {
    return this.contract.register(token)
  }

  /** ---------- 管理方法（owner） ---------- */

  /** 设置反狙击配置（持续秒数 / 早期最大持仓占比 / 创建者最大买入占比） */
  setAntiSnipeConfig(
    antiSnipeSeconds: bigint,
    maxEarlyHoldBps: bigint,
    maxCreatorBuyBps: bigint,
  ): Promise<TransactionResponse> {
    return this.contract.setAntiSnipeConfig(antiSnipeSeconds, maxEarlyHoldBps, maxCreatorBuyBps)
  }

  /** 设置 Bonding Curve 参数（初始虚拟 BNB 储备 / 可售代币量 / 迁移流动性代币量） */
  setCurveParams(vBnb0: bigint, ySale: bigint, yLiquidity: bigint): Promise<TransactionResponse> {
    return this.contract.setCurveParams(vBnb0, ySale, yLiquidity)
  }

  /** 设置毕业迁移用的 DEX 配置（V2 Router / WBNB 地址） */
  setDexConfig(v2Router: string, wbnb: string): Promise<TransactionResponse> {
    return this.contract.setDexConfig(v2Router, wbnb)
  }

  /** 设置工厂合约地址 */
  setFactory(factory: string): Promise<TransactionResponse> {
    return this.contract.setFactory(factory)
  }

  /** 设置平台 / 二级市场手续费收款地址 */
  setFeeAddresses(platformFeeAddress: string, secondaryFeeAddress: string): Promise<TransactionResponse> {
    return this.contract.setFeeAddresses(platformFeeAddress, secondaryFeeAddress)
  }

  /** 转移合约 owner */
  transferOwnership(newOwner: string): Promise<TransactionResponse> {
    return this.contract.transferOwnership(newOwner)
  }

  /** 放弃合约 owner */
  renounceOwnership(): Promise<TransactionResponse> {
    return this.contract.renounceOwnership()
  }
}
