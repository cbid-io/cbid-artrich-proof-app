import type { ContractRunner, TransactionResponse } from 'ethers'
import { BaseContract } from '@/contracts/BaseContract'
import { RWA_LAUNCH_FACTORY_ABI } from './abi'

/** createToken 的入参，与合约 CreationParams tuple 字段一致 */
export interface CreationParams {
  /** 绑定的 NFT 合约地址 */
  nftContract: string
  /** 绑定的 NFT tokenId */
  nftTokenId: bigint
  /** 代币符号 */
  symbol: string
  /** 营销钱包地址 */
  marketingWallet: string
  /** 营销分配（基点 bps） */
  marketingBps: number
  /** 销毁分配（基点 bps） */
  burnBps: number
  /** 分红分配（基点 bps） */
  dividendBps: number
  /** 参与分红的最小持币量 */
  minBalanceForDividends: bigint
  /** 初始买入可接受的最小代币产出（滑点保护） */
  minTokensOut: bigint
  /** 推特链接（非必填，未填传空字符串） */
  twitter: string
  /** 官网链接（非必填，未填传空字符串） */
  website: string
  /** 电报链接（非必填，未填传空字符串） */
  telegram: string
  /** Debox 链接（非必填，未填传空字符串） */
  debox: string
}

/** 工厂配置与税费常量聚合 */
export interface FactoryConfig {
  onePerWalletPerNft: boolean
  oneTokenPerNft: boolean
  bps: bigint
  minCreatorTaxBps: bigint
  maxCreatorTaxBps: bigint
  secondaryTaxBps: bigint
}

/**
 * RwaLaunchFactory 合约封装类。
 * 通过 hooks 目录下的独立 hook 实例化并调用，页面无需关心实例化细节。
 * runner 传 Provider 只读，传 Signer 可读可写。
 */
export class RwaLaunchFactoryContract extends BaseContract {
  constructor(address: string, runner: ContractRunner) {
    super(address, RWA_LAUNCH_FACTORY_ABI, runner)
  }

  /** ---------- 读方法 ---------- */

  allTokensLength(): Promise<bigint> {
    return this.contract.allTokensLength()
  }

  allTokens(index: bigint): Promise<string> {
    return this.contract.allTokens(index)
  }

  isToken(token: string): Promise<boolean> {
    return this.contract.isToken(token)
  }

  nftWhitelisted(nft: string): Promise<boolean> {
    return this.contract.nftWhitelisted(nft)
  }

  nftLaunchCount(nft: string, tokenId: bigint): Promise<bigint> {
    return this.contract.nftLaunchCount(nft, tokenId)
  }

  /** 查询某 NFT 的指定 tokenId 是否被拉黑（禁止发行） */
  nftTokenBlocked(nft: string, tokenId: bigint): Promise<boolean> {
    return this.contract.nftTokenBlocked(nft, tokenId)
  }

  walletNftLaunched(
    wallet: string,
    nft: string,
    tokenId: bigint,
  ): Promise<boolean> {
    return this.contract.walletNftLaunched(wallet, nft, tokenId)
  }

  onePerWalletPerNft(): Promise<boolean> {
    return this.contract.onePerWalletPerNft()
  }

  oneTokenPerNft(): Promise<boolean> {
    return this.contract.oneTokenPerNft()
  }

  hub(): Promise<string> {
    return this.contract.hub()
  }

  implementation(): Promise<string> {
    return this.contract.implementation()
  }

  owner(): Promise<string> {
    return this.contract.owner()
  }

  /** 一次性读取工厂配置与税费常量 */
  async getFactoryConfig(): Promise<FactoryConfig> {
    const [
      onePerWalletPerNft,
      oneTokenPerNft,
      bps,
      minCreatorTaxBps,
      maxCreatorTaxBps,
      secondaryTaxBps,
    ] = await Promise.all([
      this.contract.onePerWalletPerNft() as Promise<boolean>,
      this.contract.oneTokenPerNft() as Promise<boolean>,
      this.contract.BPS() as Promise<bigint>,
      this.contract.MIN_CREATOR_TAX_BPS() as Promise<bigint>,
      this.contract.MAX_CREATOR_TAX_BPS() as Promise<bigint>,
      this.contract.SECONDARY_TAX_BPS() as Promise<bigint>,
    ])
    return {
      onePerWalletPerNft,
      oneTokenPerNft,
      bps,
      minCreatorTaxBps,
      maxCreatorTaxBps,
      secondaryTaxBps,
    }
  }

  /** ---------- 写方法 ---------- */

  /** 发行一枚绑定 NFT 的 RWA 代币，value 为初始买入的 BNB（wei） */
  createToken(
    params: CreationParams,
    value: bigint = 0n,
  ): Promise<TransactionResponse> {
    return this.contract.createToken(params, { value })
  }

  /** 设置某 NFT 指定 tokenId 的拉黑状态（禁止/恢复发行） */
  setNftTokenBlocked(
    nft: string,
    tokenId: bigint,
    blocked: boolean,
  ): Promise<TransactionResponse> {
    return this.contract.setNftTokenBlocked(nft, tokenId, blocked)
  }

  setNftWhitelist(nft: string, allowed: boolean): Promise<TransactionResponse> {
    return this.contract.setNftWhitelist(nft, allowed)
  }

  setNftWhitelistBatch(
    nfts: string[],
    allowed: boolean,
  ): Promise<TransactionResponse> {
    return this.contract.setNftWhitelistBatch(nfts, allowed)
  }

  setOnePerWalletPerNft(enabled: boolean): Promise<TransactionResponse> {
    return this.contract.setOnePerWalletPerNft(enabled)
  }

  setOneTokenPerNft(enabled: boolean): Promise<TransactionResponse> {
    return this.contract.setOneTokenPerNft(enabled)
  }

  transferOwnership(newOwner: string): Promise<TransactionResponse> {
    return this.contract.transferOwnership(newOwner)
  }

  renounceOwnership(): Promise<TransactionResponse> {
    return this.contract.renounceOwnership()
  }
}
