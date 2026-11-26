/**
 * PancakeSwap V2 Router 最小 ABI：仅取报价所需的只读方法。
 * 代币发射到外盘（DEX）后，用 getAmountsOut 沿兑换路径预估产出。
 */
export const PANCAKE_ROUTER_ABI = [
  'function getAmountsOut(uint256 amountIn, address[] path) view returns (uint256[] amounts)',
  'function WETH() view returns (address)',
  'function factory() view returns (address)',
  'function swapExactETHForTokensSupportingFeeOnTransferTokens(uint256 amountOutMin, address[] path, address to, uint256 deadline) payable',
  'function swapExactTokensForETHSupportingFeeOnTransferTokens(uint256 amountIn, uint256 amountOutMin, address[] path, address to, uint256 deadline)',
] as const
