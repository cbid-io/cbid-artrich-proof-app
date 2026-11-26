import type { ContractRunner, TransactionResponse } from 'ethers'
import { BaseContract } from '@/contracts/BaseContract'
import { FLAP_PORTAL_ABI } from './abi'

export interface LauncherFactoryMultiplier {
  enabled: boolean
  multiplierBps: number
}

export interface LaunchQuoteConfig {
  enabled: boolean
  quotePriceUsd: bigint
}

/**
 * Portal：创建募资轮、读取锁盐费与流动性报价。
 * BNB Chain 与测试网使用同一地址。
 */
export class FlapPortalContract extends BaseContract {
  constructor(address: string, runner: ContractRunner) {
    super(address, FLAP_PORTAL_ABI, runner)
  }

  saltLockFee(): Promise<bigint> {
    return this.contract.SALT_LOCK_FEE()
  }

  async launcherFactoryMultiplier(factory: string): Promise<LauncherFactoryMultiplier> {
    const [enabled, multiplierBps] = await this.contract.launcherFactoryMultiplier(factory)
    return { enabled: Boolean(enabled), multiplierBps: Number(multiplierBps) }
  }

  async launchQuoteConfig(kind: number, quoteToken: string): Promise<LaunchQuoteConfig> {
    const [enabled, quotePriceUsd] = await this.contract.launchQuoteConfig(kind, quoteToken)
    return { enabled: Boolean(enabled), quotePriceUsd }
  }

  newLauncher(factory: string, data: string, value: bigint): Promise<TransactionResponse> {
    return this.contract.newLauncher(factory, data, { value })
  }
}
