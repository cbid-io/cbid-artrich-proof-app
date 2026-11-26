import type { ContractRunner, TransactionResponse } from 'ethers'
import { BaseContract } from '@/contracts/BaseContract'
import { ARTWORK_NFT_ABI } from './abi'

/** NFT 基础信息聚合 */
export interface NftInfo {
  name: string
  symbol: string
  owner: string
  nextTokenId: bigint
}

/**
 * ArtworkNFT（ERC721）合约封装类。
 * 通过 hooks 目录下的独立 hook 实例化并调用，页面无需关心实例化细节。
 * runner 传 Provider 只读，传 Signer 可读可写。
 */
export class ArtworkNFTContract extends BaseContract {
  constructor(address: string, runner: ContractRunner) {
    super(address, ARTWORK_NFT_ABI, runner)
  }

  /** ---------- 读方法 ---------- */

  async getNftInfo(): Promise<NftInfo> {
    const [name, symbol, owner, nextTokenId] = await Promise.all([
      this.contract.name() as Promise<string>,
      this.contract.symbol() as Promise<string>,
      this.contract.owner() as Promise<string>,
      this.contract.nextTokenId() as Promise<bigint>,
    ])
    return { name, symbol, owner, nextTokenId }
  }

  name(): Promise<string> {
    return this.contract.name()
  }

  symbol(): Promise<string> {
    return this.contract.symbol()
  }

  owner(): Promise<string> {
    return this.contract.owner()
  }

  nextTokenId(): Promise<bigint> {
    return this.contract.nextTokenId()
  }

  balanceOf(owner: string): Promise<bigint> {
    return this.contract.balanceOf(owner)
  }

  ownerOf(tokenId: bigint): Promise<string> {
    return this.contract.ownerOf(tokenId)
  }

  getApproved(tokenId: bigint): Promise<string> {
    return this.contract.getApproved(tokenId)
  }

  isApprovedForAll(owner: string, operator: string): Promise<boolean> {
    return this.contract.isApprovedForAll(owner, operator)
  }

  tokenURI(tokenId: bigint): Promise<string> {
    return this.contract.tokenURI(tokenId)
  }

  tokenName(tokenId: bigint): Promise<string> {
    return this.contract.tokenName(tokenId)
  }

  /** ---------- 写方法 ---------- */

  mint(to: string, name_: string, fullURI: string): Promise<TransactionResponse> {
    return this.contract.mint(to, name_, fullURI)
  }

  batchMint(to: string, names: string[], baseURI: string): Promise<TransactionResponse> {
    return this.contract.batchMint(to, names, baseURI)
  }

  approve(to: string, tokenId: bigint): Promise<TransactionResponse> {
    return this.contract.approve(to, tokenId)
  }

  setApprovalForAll(operator: string, approved: boolean): Promise<TransactionResponse> {
    return this.contract.setApprovalForAll(operator, approved)
  }

  transferFrom(from: string, to: string, tokenId: bigint): Promise<TransactionResponse> {
    return this.contract.transferFrom(from, to, tokenId)
  }

  safeTransferFrom(from: string, to: string, tokenId: bigint): Promise<TransactionResponse> {
    return this.contract['safeTransferFrom(address,address,uint256)'](from, to, tokenId)
  }

  transferOwnership(newOwner: string): Promise<TransactionResponse> {
    return this.contract.transferOwnership(newOwner)
  }
}
