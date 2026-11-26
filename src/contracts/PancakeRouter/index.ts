import type { ContractRunner } from 'ethers'
import { BaseContract } from '@/contracts/BaseContract'
import { PANCAKE_ROUTER_ABI } from './abi'

/**
 * PancakeSwap V2 Router 合约封装类（仅报价用）。
 * 通过 hooks 目录下的独立 hook 实例化并调用，页面无需关心实例化细节。
 * runner 传 Provider 只读即可满足报价需求。
 */
export class PancakeRouterContract extends BaseContract {
  constructor(address: string, runner: ContractRunner) {
    super(address, PANCAKE_ROUTER_ABI, runner)
  }

  /** ---------- 读方法 ---------- */

  /** 预估：沿 path 兑换 amountIn 的各级产出，最后一项为最终产出 */
  getAmountsOut(amountIn: bigint, path: string[]): Promise<bigint[]> {
    return this.contract.getAmountsOut(amountIn, path)
  }

  /** 该 Router 对应的 V2 Factory 地址（用于查交易对地址） */
  factory(): Promise<string> {
    return this.contract.factory()
  }

  /** 用 BNB 买入（支持转账税） */
  swapExactETHForTokensSupportingFeeOnTransferTokens(
    amountOutMin: bigint,
    path: string[],
    to: string,
    deadline: bigint,
    value: bigint,
  ) {
    return this.contract.swapExactETHForTokensSupportingFeeOnTransferTokens(
      amountOutMin,
      path,
      to,
      deadline,
      { value },
    )
  }

  /** 卖出换 BNB（支持转账税） */
  swapExactTokensForETHSupportingFeeOnTransferTokens(
    amountIn: bigint,
    amountOutMin: bigint,
    path: string[],
    to: string,
    deadline: bigint,
  ) {
    return this.contract.swapExactTokensForETHSupportingFeeOnTransferTokens(
      amountIn,
      amountOutMin,
      path,
      to,
      deadline,
    )
  }
}
