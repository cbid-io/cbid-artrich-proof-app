import { createBrowserRouter } from 'react-router-dom'
import { Layout } from '@/components/Layout'
import { Home } from '@/pages/Home'
import { Library } from '@/pages/Library'
import { ArtDetail } from '@/pages/Art'
import { MiniProgram } from '@/pages/MiniProgram'
import { Launchpad } from '@/pages/Launchpad'
import { Portfolio } from '@/pages/Portfolio'
import { Trade } from '@/pages/Trade'
import { TradeHub } from '@/pages/Trade/TradeHub'
import { Leaderboard } from '@/pages/Leaderboard'
import { TradingView } from '@/pages/TradingView'
import { NotFound } from '@/pages/NotFound'
import { ROUTE_PATHS } from './routes'

export const router = createBrowserRouter([
  {
    path: ROUTE_PATHS.HOME,
    element: <Layout />,
    children: [
      { index: true, element: <Home /> },
      { path: ROUTE_PATHS.LIBRARY, element: <Library /> },
      { path: ROUTE_PATHS.ART_DETAIL, element: <ArtDetail /> },
      { path: ROUTE_PATHS.MINI_PROGRAM, element: <MiniProgram /> },
      { path: ROUTE_PATHS.LAUNCHPAD, element: <Launchpad /> },
      { path: ROUTE_PATHS.LAUNCHPAD_DETAIL, element: <Launchpad /> },
      { path: ROUTE_PATHS.TRADE, element: <Trade /> },
      { path: ROUTE_PATHS.TRADE_DETAIL, element: <TradeHub /> },
      { path: ROUTE_PATHS.PORTFOLIO, element: <Portfolio /> },
      { path: ROUTE_PATHS.PORTFOLIO_SECTION, element: <Portfolio /> },
      { path: ROUTE_PATHS.LEADERBOARD, element: <Leaderboard /> },
      { path: ROUTE_PATHS.TRADING_VIEW, element: <TradingView /> },
      { path: '*', element: <NotFound /> },
    ],
  },
])
