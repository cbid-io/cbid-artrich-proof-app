import type { ContractRunner } from 'ethers'
import { BaseContract } from '@/contracts/BaseContract'
import { FLAP_LAUNCH_FACTORY_ABI } from './abi'

/**
 * FlapLaunchFactory：当前轮、黑名单、作品集合与兑换金库。
 * runner 传 Provider 只读，传 Signer 可读可写。
 */
export class FlapLaunchFactoryContract extends BaseContract {
  constructor(address: string, runner: ContractRunner) {
    super(address, FLAP_LAUNCH_FACTORY_ABI, runner)
  }

  artworkCollection(): Promise<string> {
    return this.contract.artworkCollection()
  }

  redemptionVault(): Promise<string> {
    return this.contract.redemptionVault()
  }

  latestLauncher(collection: string, tokenId: bigint): Promise<string> {
    return this.contract.latestLauncher(collection, tokenId)
  }

  blockedTokenIds(tokenId: bigint): Promise<boolean> {
    return this.contract.blockedTokenIds(tokenId)
  }
}
