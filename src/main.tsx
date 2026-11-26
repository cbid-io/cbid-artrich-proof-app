import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router-dom'
import { AntdProvider } from '@/providers/AntdProvider'
import { WalletProvider } from '@/wallet/WalletProvider'
import { router } from '@/router'
import '@/i18n'
import './index.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AntdProvider>
      <WalletProvider>
        <RouterProvider router={router} />
      </WalletProvider>
    </AntdProvider>
  </StrictMode>,
)
