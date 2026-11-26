import type { ContractRunner } from 'ethers'
import { BaseContract } from '@/contracts/BaseContract'
import { PANCAKE_FACTORY_ABI } from './abi'

/**
 * PancakeSwap V2 Factory 合约封装类（仅查交易对地址用）。
 * 通过 hooks 目录下的独立 hook 实例化并调用。runner 传 Provider 只读即可。
 */
export class PancakeFactoryContract extends BaseContract {
  constructor(address: string, runner: ContractRunner) {
    super(address, PANCAKE_FACTORY_ABI, runner)
  }

  /** ---------- 读方法 ---------- */

  /** 查询 tokenA / tokenB 的交易对地址，零地址表示交易对不存在 */
  getPair(tokenA: string, tokenB: string): Promise<string> {
    return this.contract.getPair(tokenA, tokenB)
  }
}
