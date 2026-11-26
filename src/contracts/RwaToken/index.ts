import type { ContractRunner, TransactionResponse } from 'ethers'
import { BaseContract } from '@/contracts/BaseContract'
import { RWA_TOKEN_ABI } from './abi'

/** 代币基础信息 */
export interface TokenInfo {
  name: string
  symbol: string
  decimals: number
  totalSupply: bigint
}

/** 社交链接（socialLinks 返回的命名元组） */
export interface SocialLinks {
  twitter: string
  website: string
  telegram: string
  debox: string
}

/** 税费配置聚合（基点 bps；creator 为总创作者税，拆分为营销/销毁/分红） */
export interface TaxConfig {
  creatorTaxBps: number
  marketingBps: number
  burnBps: number
  dividendBps: number
  totalTaxBps: number
}

/** initialize 入参，与合约 InitParams tuple 字段一致（一般由工厂克隆时调用） */
export interface InitParams {
  name: string
  symbol: string
  hub: string
  creator: string
  marketingWallet: string
  marketingBps: number
  burnBps: number
  dividendBps: number
  minBalanceForDividends: bigint
  nftContract: string
  nftTokenId: bigint
  socials: SocialLinks
}

/**
 * RwaToken（ERC20 + 分红/税费/发射机制）合约封装类。
 * 通过 hooks 目录下的独立 hook 实例化并调用，页面无需关心实例化细节。
 * runner 传 Provider 只读，传 Signer 可读可写。
 */
export class RwaTokenContract extends BaseContract {
  constructor(address: string, runner: ContractRunner) {
    super(address, RWA_TOKEN_ABI, runner)
  }

  /** ---------- 读方法：常量 ---------- */

  BPS(): Promise<bigint> {
    return this.contract.BPS()
  }

  DEAD(): Promise<string> {
    return this.contract.DEAD()
  }

  PLATFORM_TAX_BPS(): Promise<bigint> {
    return this.contract.PLATFORM_TAX_BPS()
  }

  SECONDARY_TAX_BPS(): Promise<bigint> {
    return this.contract.SECONDARY_TAX_BPS()
  }

  /** ---------- 读方法：ERC20 基础 ---------- */

  name(): Promise<string> {
    return this.contract.name()
  }

  symbol(): Promise<string> {
    return this.contract.symbol()
  }

  async decimals(): Promise<number> {
    return Number(await this.contract.decimals())
  }

  totalSupply(): Promise<bigint> {
    return this.contract.totalSupply()
  }

  balanceOf(account: string): Promise<bigint> {
    return this.contract.balanceOf(account)
  }

  allowance(owner: string, spender: string): Promise<bigint> {
    return this.contract.allowance(owner, spender)
  }

  /** 一次性读取代币基础信息（name/symbol/decimals/totalSupply） */
  async getTokenInfo(): Promise<TokenInfo> {
    const [name, symbol, decimals, totalSupply] = await Promise.all([
      this.contract.name() as Promise<string>,
      this.contract.symbol() as Promise<string>,
      this.contract.decimals() as Promise<bigint>,
      this.contract.totalSupply() as Promise<bigint>,
    ])
    return { name, symbol, decimals: Number(decimals), totalSupply }
  }

  /** ---------- 读方法：税费 / 角色 / 配置 ---------- */

  async creatorTaxBps(): Promise<number> {
    return Number(await this.contract.creatorTaxBps())
  }

  async marketingBps(): Promise<number> {
    return Number(await this.contract.marketingBps())
  }

  async burnBps(): Promise<number> {
    return Number(await this.contract.burnBps())
  }

  async dividendBps(): Promise<number> {
    return Number(await this.contract.dividendBps())
  }

  async totalTaxBps(): Promise<number> {
    return Number(await this.contract.totalTaxBps())
  }

  creator(): Promise<string> {
    return this.contract.creator()
  }

  marketingWallet(): Promise<string> {
    return this.contract.marketingWallet()
  }

  factory(): Promise<string> {
    return this.contract.factory()
  }

  hub(): Promise<string> {
    return this.contract.hub()
  }

  minBalanceForDividends(): Promise<bigint> {
    return this.contract.minBalanceForDividends()
  }

  swapTokensAtAmount(): Promise<bigint> {
    return this.contract.swapTokensAtAmount()
  }

  /** 一次性读取税费配置（creator 总税 + 营销/销毁/分红拆分 + 合计） */
  async getTaxConfig(): Promise<TaxConfig> {
    const [creatorTaxBps, marketingBps, burnBps, dividendBps, totalTaxBps] =
      await Promise.all([
        this.contract.creatorTaxBps() as Promise<bigint>,
        this.contract.marketingBps() as Promise<bigint>,
        this.contract.burnBps() as Promise<bigint>,
        this.contract.dividendBps() as Promise<bigint>,
        this.contract.totalTaxBps() as Promise<bigint>,
      ])
    return {
      creatorTaxBps: Number(creatorTaxBps),
      marketingBps: Number(marketingBps),
      burnBps: Number(burnBps),
      dividendBps: Number(dividendBps),
      totalTaxBps: Number(totalTaxBps),
    }
  }

  /** ---------- 读方法：NFT 绑定 / 发射状态 ---------- */

  nftContract(): Promise<string> {
    return this.contract.nftContract()
  }

  nftTokenId(): Promise<bigint> {
    return this.contract.nftTokenId()
  }

  nftTokenURI(): Promise<string> {
    return this.contract.nftTokenURI()
  }

  isLaunched(): Promise<boolean> {
    return this.contract.isLaunched()
  }

  pair(): Promise<string> {
    return this.contract.pair()
  }

  /** 社交链接（命名元组 → 对象） */
  async socialLinks(): Promise<SocialLinks> {
    const r = await this.contract.socialLinks()
    return {
      twitter: r.twitter,
      website: r.website,
      telegram: r.telegram,
      debox: r.debox,
    }
  }

  /** ---------- 读方法：分红 / 资金桶 ---------- */

  accumulativeDividendOf(account: string): Promise<bigint> {
    return this.contract.accumulativeDividendOf(account)
  }

  withdrawableDividendOf(account: string): Promise<bigint> {
    return this.contract.withdrawableDividendOf(account)
  }

  withdrawnDividends(account: string): Promise<bigint> {
    return this.contract.withdrawnDividends(account)
  }

  dividendExcluded(account: string): Promise<boolean> {
    return this.contract.dividendExcluded(account)
  }

  dividendShares(account: string): Promise<bigint> {
    return this.contract.dividendShares(account)
  }

  magnifiedDividendCorrections(account: string): Promise<bigint> {
    return this.contract.magnifiedDividendCorrections(account)
  }

  magnifiedDividendPerShare(): Promise<bigint> {
    return this.contract.magnifiedDividendPerShare()
  }

  totalDividendShares(): Promise<bigint> {
    return this.contract.totalDividendShares()
  }

  totalDividendsDistributed(): Promise<bigint> {
    return this.contract.totalDividendsDistributed()
  }

  pendingUndistributedDividends(): Promise<bigint> {
    return this.contract.pendingUndistributedDividends()
  }

  dividendPoolBnb(): Promise<bigint> {
    return this.contract.dividendPoolBnb()
  }

  dividendTokenBucket(): Promise<bigint> {
    return this.contract.dividendTokenBucket()
  }

  bnbBucket(): Promise<bigint> {
    return this.contract.bnbBucket()
  }

  /** ---------- 写方法 ---------- */

  approve(spender: string, value: bigint): Promise<TransactionResponse> {
    return this.contract.approve(spender, value)
  }

  transfer(to: string, value: bigint): Promise<TransactionResponse> {
    return this.contract.transfer(to, value)
  }

  transferFrom(from: string, to: string, value: bigint): Promise<TransactionResponse> {
    return this.contract.transferFrom(from, to, value)
  }

  /** 领取应得分红（BNB） */
  claim(): Promise<TransactionResponse> {
    return this.contract.claim()
  }

  /** 向合约注入分红（payable，value 为 BNB wei，一般由 hub 调用） */
  notifyDividends(value: bigint = 0n): Promise<TransactionResponse> {
    return this.contract.notifyDividends({ value })
  }

  /** 发射（绑定交易对，一般由 hub/工厂调用） */
  launch(pair_: string): Promise<TransactionResponse> {
    return this.contract.launch(pair_)
  }

  /** 清扫合约内 BNB */
  sweepBnb(): Promise<TransactionResponse> {
    return this.contract.sweepBnb()
  }

  /** 初始化（一般由工厂克隆后调用） */
  initialize(p: InitParams): Promise<TransactionResponse> {
    return this.contract.initialize(p)
  }
}
