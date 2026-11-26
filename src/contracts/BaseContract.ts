import { Contract, type ContractRunner, type InterfaceAbi } from 'ethers'

/**
 * 合约基类：统一实例化 ethers Contract，子类通过 this.contract 调用方法。
 * runner 传入 Provider 时只能读，传入 Signer 时可读可写。
 */
export abstract class BaseContract {
  readonly address: string
  protected readonly contract: Contract

  constructor(address: string, abi: InterfaceAbi, runner: ContractRunner) {
    this.address = address
    this.contract = new Contract(address, abi, runner)
  }

  /** 返回底层 ethers Contract，用于事件监听等高级用法 */
  get raw(): Contract {
    return this.contract
  }
}
