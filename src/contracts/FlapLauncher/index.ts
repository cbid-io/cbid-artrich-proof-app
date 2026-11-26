import type { ContractRunner, TransactionResponse } from 'ethers'
import { BaseContract } from '@/contracts/BaseContract'
import { FLAP_LAUNCHER_ABI } from '@/contracts/FlapLaunchFactory/abi'

/** 最后一笔认购和重试建池要跑发射路径，预留约 900 万 gas */
export const FLAP_LAUNCH_GAS_LIMIT = 9_000_000n

/**
 * 单轮 FlapLauncher。
 * runner 传 Provider 只读，传 Signer 可认购、退款、重试建池和领取。
 */
export class FlapLauncherContract extends BaseContract {
  constructor(address: string, runner: ContractRunner) {
    super(address, FLAP_LAUNCHER_ABI, runner)
  }

  /** ethers Contract.target 是地址，读函数必须走 getFunction */
  private call<T>(method: string, ...args: unknown[]): Promise<T> {
    const fn = this.contract.getFunction(method)
    return fn(...args) as Promise<T>
  }

  status(): Promise<bigint> {
    return this.call('status')
  }

  target(): Promise<bigint> {
    return this.call('target')
  }

  raised(): Promise<bigint> {
    return this.call('raised')
  }

  remaining(): Promise<bigint> {
    return this.call('remaining')
  }

  deadline(): Promise<bigint> {
    return this.call('deadline')
  }

  retryDeadline(): Promise<bigint> {
    return this.call('retryDeadline')
  }

  contributions(account: string): Promise<bigint> {
    return this.call('contributions', account)
  }

  refundable(account: string): Promise<bigint> {
    return this.call('refundable', account)
  }

  credits(account: string): Promise<bigint> {
    return this.call('credits', account)
  }

  icoTokens(): Promise<bigint> {
    return this.call('icoTokens')
  }

  creator(): Promise<string> {
    return this.call('creator')
  }

  token(): Promise<string> {
    return this.call('token')
  }

  pair(): Promise<string> {
    return this.call('pair')
  }

  name(): Promise<string> {
    return this.call('name')
  }

  symbol(): Promise<string> {
    return this.call('symbol')
  }

  claimableBuyer(account: string): Promise<bigint> {
    return this.call('claimableBuyer', account)
  }

  claimableCreator(): Promise<bigint> {
    return this.call('claimableCreator')
  }

  contribute(value: bigint): Promise<TransactionResponse> {
    return this.call('contribute', { value, gasLimit: FLAP_LAUNCH_GAS_LIMIT })
  }

  retryLiquidity(): Promise<TransactionResponse> {
    return this.call('retryLiquidity', { gasLimit: FLAP_LAUNCH_GAS_LIMIT })
  }

  refund(recipient: string): Promise<TransactionResponse> {
    return this.call('refund', recipient)
  }

  withdrawCredit(recipient: string): Promise<TransactionResponse> {
    return this.call('withdrawCredit', recipient)
  }

  claimBuyer(): Promise<TransactionResponse> {
    return this.call('claimBuyer')
  }

  claimCreator(): Promise<TransactionResponse> {
    return this.call('claimCreator')
  }
}
